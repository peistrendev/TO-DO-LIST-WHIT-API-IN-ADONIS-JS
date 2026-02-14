import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'

export default class UsersController {

    async login({ request, response, auth }: HttpContext) {
        try {
            // Obtener uid (email o username) y password del request
            const { uid, password } = request.only(['uid', 'password'])

            // Verificar que se proporcionen ambos campos
            if (!uid || !password) {
                return response.status(400).json({ message: 'UID (email o username) y contraseña son requeridos' })
            }

            // Verificar credenciales usando el mixin withAuthFinder
            const user = await User.verifyCredentials(uid, password)

            // Si las credenciales son válidas, iniciar sesión con el guard de sesión
            await auth.use('web').login(user)

            // Retornar respuesta exitosa (puedes incluir datos del usuario si lo deseas)
            return response.status(200).json({ 
                message: 'Inicio de sesión exitoso', 
                user: { id: user.id, email: user.email, username: user.username } 
            })
        } catch (error) {
            // Manejo de errores: credenciales inválidas o problemas internos
            if (error.code === 'E_INVALID_CREDENTIALS') {
                return response.status(401).json({ message: 'Credenciales inválidas' })
            }
            return response.status(500).json({ message: 'Error al iniciar sesión', error: error.message })
        }
    }

    async logout({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.status(200).json({ message: 'Sesión cerrada exitosamente' })
}
    

    //Show Users
    async index({ response }: HttpContext) {

        const userList = await User.all()

        if(!userList) {
            return response.status(404).json({ message: 'No hay usuarios registrados' })
        }
        
        try {
            const users = await User.all()
            return response.status(200).json({message: 'Consulta exitosa', users})
        } catch (error) {
            return response.status(500).json({ message: 'Error al obtener usuarios', error })
        }
    }

    //Create User
    async store({  request, response }:HttpContext) {

        const data = request.only(['username','email', 'password'])
        const existUser = await User.findBy('email', data.email)

        if (existUser) {
            return response.status(400).json({ message: 'El usuario ya existe' })
          }  
       
        try {   
         const user = await User.create(data)
            return response.status(200).json({ message: 'Usuario creado exitosamente', user })
        } catch (error) {
            return response.status(500).json({ message: 'Error al crear usuario', error: error.message } )
        }
    }

    //update User
    async update({ params, request, response }: HttpContext) {
        try
        {
            const user = await User.find(params.id)
            if (!user) {
                return response.status(404).json({ message: 'Usuario no encontrado' })
            }

            const data = request.only(['email', 'password','username'])

            //actualizar los campos del usuario
            user.merge(data)
            //guardar los cambios
            await user.save()   
            return response.status(200).json({message: 'Usuario actualizado exitosamente', user})
        } catch (error) {
            return response.status(500).json({ message: 'Error al actualizar usuario', error })
        }

    
    } 
    
    async destroy({ params, response }: HttpContext) {
        try {
            const user = await User.find(params.id)
            if (!user) {
                return response.status(404).json({ message: 'Usuario no encontrado' })
            }

            await user.delete()
            return response.status(200).json({ message: 'Usuario eliminado correctamente' })

        } catch (error) {
            return response.status(500).json({ message: 'Error al eliminar usuario', error })
        }
    }
}