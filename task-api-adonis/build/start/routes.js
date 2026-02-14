import router from '@adonisjs/core/services/router';
import auth from '#middleware/auth_middleware';
const User = () => import('#controllers/users_controller');
const Task = () => import('#controllers/tasks_controller');
router.group(() => {
    router.post('/login', [User, 'login']);
    router.post('/logout', [User, 'logout']).middleware(() => new auth());
    router.get('/', [User, 'index']);
    router.post('/', [User, 'store']);
    router.put('/:id', [User, 'update']);
    router.delete('/:id', [User, 'destroy']);
}).prefix('/api/users');
router.group(() => {
    router.get('/:id', [Task, 'index']);
    router.get('/:idTask/:idUser', [Task, 'showTask']);
    router.post('/:id', [Task, 'store']);
    router.put('/:idTask/:idUser', [Task, 'update']);
    router.delete('/:idTask/:idUser', [Task, 'delete']);
}).prefix('/api/task');
//# sourceMappingURL=routes.js.map