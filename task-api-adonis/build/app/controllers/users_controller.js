import User from '#models/user';
export default class UsersController {
    async login({ request, response, auth }) {
        try {
            const { uid, password } = request.only(['uid', 'password']);
            if (!uid || !password) {
                return response.status(400).json({ message: 'UID (email o username) y contraseña son requeridos' });
            }
            const user = await User.verifyCredentials(uid, password);
            await auth.use('web').login(user);
            return response.status(200).json({
                message: 'Inicio de sesión exitoso',
                user: { id: user.id, email: user.email, username: user.username }
            });
        }
        catch (error) {
            if (error.code === 'E_INVALID_CREDENTIALS') {
                return response.status(401).json({ message: 'Credenciales inválidas' });
            }
            return response.status(500).json({ message: 'Error al iniciar sesión', error: error.message });
        }
    }
    async logout({ auth, response }) {
        await auth.use('web').logout();
        return response.status(200).json({ message: 'Sesión cerrada exitosamente' });
    }
    async index({ response }) {
        const userList = await User.all();
        if (!userList) {
            return response.status(404).json({ message: 'No hay usuarios registrados' });
        }
        try {
            const users = await User.all();
            return response.status(200).json({ message: 'Consulta exitosa', users });
        }
        catch (error) {
            return response.status(500).json({ message: 'Error al obtener usuarios', error });
        }
    }
    async store({ request, response }) {
        const data = request.only(['username', 'email', 'password']);
        const existUser = await User.findBy('email', data.email);
        if (existUser) {
            return response.status(400).json({ message: 'El usuario ya existe' });
        }
        try {
            const user = await User.create(data);
            return response.status(200).json({ message: 'Usuario creado exitosamente', user });
        }
        catch (error) {
            return response.status(500).json({ message: 'Error al crear usuario', error: error.message });
        }
    }
    async update({ params, request, response }) {
        try {
            const user = await User.find(params.id);
            if (!user) {
                return response.status(404).json({ message: 'Usuario no encontrado' });
            }
            const data = request.only(['email', 'password', 'username']);
            user.merge(data);
            await user.save();
            return response.status(200).json({ message: 'Usuario actualizado exitosamente', user });
        }
        catch (error) {
            return response.status(500).json({ message: 'Error al actualizar usuario', error });
        }
    }
    async destroy({ params, response }) {
        try {
            const user = await User.find(params.id);
            if (!user) {
                return response.status(404).json({ message: 'Usuario no encontrado' });
            }
            await user.delete();
            return response.status(200).json({ message: 'Usuario eliminado correctamente' });
        }
        catch (error) {
            return response.status(500).json({ message: 'Error al eliminar usuario', error });
        }
    }
}
//# sourceMappingURL=users_controller.js.map