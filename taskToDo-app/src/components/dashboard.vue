<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-700 to-gray-800 flex flex-col items-center py-10 px-4 font-sans">
    
    <div class="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 relative">
      
      <div class="flex justify-between items-center mb-8">
        <h2 class="text-2xl font-black text-gray-800 tracking-tight flex items-center gap-2">
          To-Do List de {{ username }}: 
        </h2>
        <button @click="handleLogout" class="text-xs font-bold text-red-400 hover:text-red-600 uppercase tracking-wider transition">
          Salir
        </button>
      </div>

      <div class="flex mb-8 ">
        
        <button 
          @click="openModal" 
          class="m-2 bg-emerald-500 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-200"
        >
          Add Text
        </button>

        <!-- Botón especial: solo visible para usuario con id 5 -->
        <button 
          v-if="userId === '5'"
          @click="openSpecialModal" 
          class="m-2 bg-blue-500 text-white px-3 py-2 rounded-lg font-bold text-xs hover:bg-blue-600 transition-colors shadow-lg shadow-blue-200"
        >
          Especial
        </button>
      </div>

      <div class="space-y-4 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
        <div 
          v-for="(task, index) in tasks" 
          :key="task.id" 
          draggable="true"
          @dragstart="onDragStart($event, index)"
          @dragover.prevent
          @drop="onDrop($event, index)"
          class="flex items-center justify-between p-1 border-b border-gray-50 pb-3 last:border-0 cursor-grab"
        >
          <div class="flex items-center gap-4 flex-1 min-w-0">
            <div 
              @click="toggleComplete(task)"
              class="w-6 h-6 rounded-full border-2 cursor-pointer flex items-center justify-center transition-all duration-300 flex-shrink-0"
              :class="task.is_completed ? 'bg-emerald-500 border-emerald-500 scale-110' : 'border-gray-300 hover:border-emerald-400'"
            >
              <svg v-if="task.is_completed" class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="4" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>

            <div class="flex flex-col min-w-0">
              <span 
                :class="{'line-through text-gray-400': task.is_completed, 'text-gray-700': !task.is_completed}"
                class="text-sm font-semibold truncate transition-all"
              >
                {{ task.title }}
              </span>
              <span 
                v-if="task.description" 
                :class="{'line-through text-gray-400': task.is_completed, 'text-gray-500': !task.is_completed}"
                class="text-xs truncate transition-all"
              >
                {{ task.description }}
              </span>
              <span class="text-[10px] font-medium text-gray-400 flex items-center gap-1 uppercase mt-0.5">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
                Realizar Tarea Hasta El: {{ formatDate(task.due_date) }}
              </span>
            </div>
          </div>

          <div class="flex items-center gap-1 ml-2">
            <button 
              @click="openEditModal(task)" 
              class="text-blue-400 hover:text-blue-600 p-1.5 transition hover:bg-blue-50 rounded-full"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
              </svg>
            </button>
            <button 
              @click="removeTask(task)" 
              class="text-red-300 hover:text-red-500 p-1.5 transition hover:bg-red-50 rounded-full"
            >
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal existente para tareas -->
    <transition name="modal">
      <div v-if="showModal" class="fixed inset-0 flex justify-center items-center z-50 bg-slate-900/60 backdrop-blur-sm" @click="closeModal">
        <div class="bg-white p-8 rounded-3xl shadow-2xl w-[90%] max-w-sm" @click.stop>
          <h3 class="text-xl font-bold text-gray-800 mb-6">
            {{ isEditing ? 'Editar Tarea' : 'Nueva Tarea' }}
          </h3>
          
          <div class="space-y-4">
            <div>
              <label class="text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">Título</label>
              <input v-model="newTitle" placeholder="¿Qué hay que hacer?" class="w-full p-3 mt-1 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition" />
            </div>
            
            <div>
              <label class="text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">Descripción</label>
              <textarea v-model="newDescription" placeholder="Detalles adicionales..." class="w-full p-3 mt-1 border border-gray-100 bg-gray-50 rounded-xl h-24 resize-none focus:ring-2 focus:ring-purple-500 outline-none"></textarea>
            </div>
            
            <div>
              <label class="text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">Fecha Límite</label>
              <input v-model="newDate" type="date" class="w-full p-3 mt-1 border border-gray-100 bg-gray-50 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none" />
            </div>
          </div>

          <div class="flex gap-3 mt-8">
            <button @click="isEditing ? updateTaskFromModal() : addTask()" class="flex-1 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition-all shadow-lg shadow-purple-200">
              {{ isEditing ? 'Actualizar' : 'Guardar' }}
            </button>
            <button @click="closeModal" class="px-5 py-3 bg-gray-100 text-gray-500 font-bold rounded-xl hover:bg-gray-200 transition">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Nuevo modal especial para usuario con id 5 -->
    <transition name="modal">
      <div v-if="showSpecialModal" class="fixed inset-0 flex justify-center items-center z-50 bg-slate-900/60 backdrop-blur-sm" @click="closeSpecialModal">
        <div class="bg-white p-8 rounded-3xl shadow-2xl w-[90%] max-w-sm" @click.stop>
          <h3 class="text-xl font-bold text-gray-800 mb-6">
            Mensaje Especial
          </h3>
          
          <p class="text-gray-700 mb-6" v-html="specialMessage"></p>

          <div class="flex justify-end">
            <button @click="closeSpecialModal" class="px-5 py-3 bg-gray-100 text-gray-500 font-bold rounded-xl hover:bg-gray-200 transition">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '@/services/api';

const route = useRoute();
const router = useRouter();
const userId = ref(route.params.id);
const username = ref(''); // Nueva variable para el username
const tasks = ref([]);

// Variables del Modal
const showModal = ref(false);
const isEditing = ref(false);
const currentTaskId = ref(null);

const newTitle = ref('');
const newDescription = ref('');
const newDate = ref('');

// Nuevas variables para el modal especial
const showSpecialModal = ref(false);
const specialMessage = ref('¡<strong>Hola!</strong> Estuve practicando nuevas herramientas de programación de las cuales pude hacer este <em><b>To-Do App</b></em> donde puedes ingresar tus tareas por hacer, especialmente hecho para ti <strong> Angeles</strong>, quien se la pasa super ocupada con muchas cosas por hacer, y de esto he estado trabajando las últimas semanas como obsequio especial de cumple.<br><br><strong>¡Disfrutalo!</strong> Sino me lo devuelves D:<br><br><em>PD:</em> Pueden registrarse otras personas y usar la app, esta en <em>fase Beta</em> pero funciona bien.');

// Variables para drag and drop
const draggedIndex = ref(null);

// Cargar tareas y obtener username al montar
onMounted(async () => {
  await loadTasks();
  // Obtener username de localStorage (asumiendo que está almacenado como JSON)
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  username.value = user.username || 'Usuario'; // Valor por defecto si no existe
});

const loadTasks = async () => {
  try {
    const response = await api.get(`/api/task/${userId.value}`);
    const rawTasks = response.data.tasks || [];
    console.log('Tareas cargadas:', rawTasks); // Depuración: Verifica si due_date llega
    tasks.value = rawTasks.map(task => ({
      ...task,
      is_completed: Boolean(task.is_completed), // Convierte de manera segura a booleano
      editing: false
    }));
  } catch (error) {
    console.error('Error al cargar tareas:', error);
  }
};

const formatDate = (date) => {
  if (!date) return 'Sin fecha';
  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) return 'Fecha inválida'; // Maneja fechas inválidas
  parsedDate.setDate(parsedDate.getDate() + 1); // Suma un día
  return parsedDate.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
};

// --- LÓGICA DEL MODAL ---

const openModal = () => {
  isEditing.value = false;
  showModal.value = true;
};

const formatDateForInput = (date) => {
  if (!date) return '';
  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) return ''; // Maneja fechas inválidas
  return parsedDate.toISOString().split('T')[0]; // Devuelve YYYY-MM-DD
};

const openEditModal = (task) => {
  isEditing.value = true;
  currentTaskId.value = task.id;
  newTitle.value = task.title;
  newDescription.value = task.description;
  newDate.value = formatDateForInput(task.due_date); // Sin sumar día extra
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  isEditing.value = false;
  currentTaskId.value = null;
  // Limpiar campos aquí también por si acaso
  newTitle.value = '';
  newDescription.value = '';
  newDate.value = '';
};

// --- LÓGICA DEL MODAL ESPECIAL ---

const openSpecialModal = () => {
  showSpecialModal.value = true;
};

const closeSpecialModal = () => {
  showSpecialModal.value = false;
};

// --- LÓGICA DRAG AND DROP ---

const onDragStart = (event, index) => {
  draggedIndex.value = index;
  event.dataTransfer.effectAllowed = 'move';
};

const onDrop = (event, dropIndex) => {
  const dragIndex = draggedIndex.value;
  if (dragIndex === dropIndex || dragIndex === null) return;

  // Reordenar el array localmente
  const [removed] = tasks.value.splice(dragIndex, 1);
  tasks.value.splice(dropIndex, 0, removed);

  // Actualizar el orden en el backend
  updateTaskOrder();
};

const updateTaskOrder = async () => {
  try {
    // Asumiendo que el backend tiene un endpoint para actualizar el orden
    // Envía un array de IDs en el nuevo orden
    const order = tasks.value.map(task => task.id);
    await api.put(`/api/task/order/${userId.value}`, { order });
  } catch (error) {
    console.error('Error al actualizar el orden:', error);
    // Opcional: revertir el orden local si falla
  }
};

// --- ACCIONES API ---

const addTask = async () => {
  if (!newTitle.value.trim()) return; // Validación básica: no agregar sin título
  try {
    const response = await api.post(`/api/task/${userId.value}`, {
      title: newTitle.value.trim(),
      description: newDescription.value.trim(),
      due_date: newDate.value,
      is_completed: 0,
    });
    const newTask = response.data.task;
    newTask.is_completed = Boolean(newTask.is_completed); // Asegura que sea booleano
    tasks.value.push(newTask);
    closeModal(); // Esto ya limpia los campos
  } catch (error) {
    console.error('Error al agregar:', error);
  }
};

const toggleComplete = async (task) => {
  task.is_completed = !task.is_completed;
  await updateTask(task);
};

const updateTaskFromModal = async () => {
  const taskIndex = tasks.value.findIndex(t => t.id === currentTaskId.value);
  if (taskIndex !== -1) {
    const updatedTask = {
      ...tasks.value[taskIndex],
      title: newTitle.value,
      description: newDescription.value,
      due_date: newDate.value
    };
    await updateTask(updatedTask);
    tasks.value[taskIndex] = updatedTask; // Actualización reactiva local
    closeModal(); // Esto ya limpia los campos
  }
};

const updateTask = async (task) => {
  try {
    await api.put(`/api/task/${task.id}/${userId.value}`, {
      title: task.title,
      description: task.description,
      due_date: task.due_date,
      is_completed: task.is_completed ? 1 : 0,
    });
  } catch (error) {
    console.error('Error al actualizar:', error);
    if (error.response) task.is_completed = !task.is_completed; // Revierte si falla
  }
};

const removeTask = async (task) => {
  if (!confirm('¿Eliminar esta tarea?')) return;
  try {
    await api.delete(`/api/task/${task.id}/${userId.value}`);
    tasks.value = tasks.value.filter(t => t.id !== task.id);
  } catch (error) {
    console.error('Error al eliminar:', error);
  }
};

const handleLogout = async () => {
  try {
    await api.post('/api/users/logout');
    localStorage.removeItem('user');
    router.push('/login');
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  }
};
</script>

<style scoped>
/* Scrollbar Estilo Imagen (Rojo) */
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #ef4444; /* Rojo */
  border-radius: 10px;
}

/* Animaciones Modal */
.modal-enter-active, .modal-leave-active {
  transition: all 0.3s ease;
}
.modal-enter-from, .modal-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(10px);
}
</style>