import { BcryptAdapter } from "../../config";
import { UserModel } from "../../data/mongodb";
import { AuthDatasource, CustomError, RegisterUserDto, UserEntity } from "../../domain";


export class AuthDatasourceImple implements AuthDatasource {

    async register(registerUserDto: RegisterUserDto): Promise<UserEntity> {
        const { name, email, password } = registerUserDto;

        try {

            // 1. verificar si el correo existe
            const exist = await UserModel.findOne({ email: email });
            if (exist) throw CustomError.badRequest('User already exists');

            const user = await UserModel.create({
                name: name,
                email: email,
                password: BcryptAdapter.hash(password),
            });

            //2. Hash de contraseña

            await user.save();

            //3. Mapear la respuesta a nuestra entidad

            // Todo: falta un mapper
            return new UserEntity(
                user.id,
                name,
                email,
                user.password,
                user.roles,
            );

        } catch (error) {
            if (error instanceof Error) {
                throw new Error(error.message);
            }
            throw CustomError.internalServer();
        }
    }

}