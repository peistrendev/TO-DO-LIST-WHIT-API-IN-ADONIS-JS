    import type { HttpContext } from '@adonisjs/core/http'
    import Task from '#models/task'

    export default class TasksController {

        async index({ response, params }: HttpContext) {
            const userId = params.id
          
            

            try {
                const tasks = await Task.query().where('user_id', userId)

                if (tasks.length === 0) {
                    return response.status(404).json({ message: 'No se encontraron tareas para este usuario' })
                }

                return response.status(200).json({ message: 'Consulta de tareas exitosa', tasks })

            } catch (error) {
                return response.status(500).json({ message: 'Error al consultar tareas', error })
            }
        }

        async store({ request, response,params }: HttpContext) {
            const userId = params.id
            const requestData = request.only(['title', 'description', 'is_completed', 'due_date'])

        const data = 
            {
                user_id: userId,
                ...requestData
            }

            try {
                const task = await Task.create(data)
                return response.status(201).json({ message: 'Tarea creada exitosamente', task })
            }catch (error) {
                return response.status(500).json({ message: 'Error al crear tarea', error })
            }
        }

        async showTask({params, response}: HttpContext){
            const taskId = params.idTask
            const userId = params.idUser

            try{
                const task = await Task.query().where('id',taskId).where('user_id',userId).first()

                if(!task ){
                    return response.status(404).json({message: 'No existe la tarea para este usuario'})
                }else{
                
                return response.status(200).json({message: 'Consulta exitosa', task})
                }

            }catch(error){
                return response.status(500).json({message: 'Error al mostrar tarea del usuario ', error: error.message })
            }
        }

        async update({params,response,request}: HttpContext) {
            const taskId = params.idTask
            const userId = params.idUser

            const task = await Task.query().where('id',taskId).where('user_id',userId).firstOrFail()

            if (!task) {
                return response.status(404).json({ message: 'Tarea no encontrada para este usuario' })
            }
            try
            {
                const data = request.only(['title', 'description', 'is_completed', 'due_date'])

                //actualizar los campos de la tarea
                task.merge(data)
                //guardar los cambios
                await task.save()   

                return response.status(200).json({message: 'Tarea actualizada exitosamente', task})
            }catch (error) {
                return response.status(500).json({ message: 'Error al actualizar tarea', error })
            }


        }

        async delete({params,response}: HttpContext){
            const taskId = params.idTask
            const userId = params.idUser

            const task = await Task.query().where('id',taskId).where('user_id',userId).firstOrFail()

            if (!task) {
                return response.status(404).json({ message: 'Tarea no encontrada para este usuario' })
            }

            try{
                await task.delete()
                return response.status(200).json({message: 'Tarea eliminada exitosamente'})
            }catch(error){
                return response.status(500).json({ message: 'Error al eliminar tarea', error })
            }
        }

    }