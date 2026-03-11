import { SignOptions } from "jsonwebtoken";
import { JwtAdapter } from "../../../config";
import { CustomError } from "../../errors/custom.error";
import { AuthRepository } from "../../repositories/auth.repository";
import { LoginUserDto } from "../../dtos/auth/login-user.dtos";
import { SessionManager } from "../../session/session-manager";

interface UserToken {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

interface LoginUserUseCase {
  execute(loginUserDto: LoginUserDto): Promise<UserToken>;
}

type SignToken = (
  payload: object,
  duration?: SignOptions["expiresIn"]
) => Promise<string | null>;

export class LoginUser implements LoginUserUseCase {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly signToken: SignToken = JwtAdapter.generateToken
  ) {}

  async execute(loginUserDto: LoginUserDto): Promise<UserToken> {
    // Store credentials in session using Singleton
    const sessionManager = SessionManager.getInstance();
    sessionManager.setCredentials(loginUserDto.email, loginUserDto.password);

    // Login user
    const user = await this.authRepository.login(loginUserDto);
    // Token
    const token = await this.signToken({ id: user.id }, "2h");
    if (!token) throw CustomError.internalServer("Error generating token");
    return {
      token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }
}
