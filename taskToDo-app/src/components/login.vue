<template>
  <div id="app">
    <div class="container" :class="{'sign-up-active' : signUp}">
      <div class="overlay-container">
        <div class="overlay">
          <div class="overlay-left">
            <h2>¡Bienvenido!</h2>
            <p>Para mantenerte conectado, inicia sesión con tu cuenta.</p>
            <button class="invert" @click="signUp = false">Iniciar Sesión</button>
          </div>
          <div class="overlay-right">
            <h2>¡Hola de nuevo!</h2>
            <p>Regístrate y comienza tu aventura con nosotros.</p>
            <button class="invert btnReg " @click="signUp = true">Registrarse</button>
          </div>
        </div>
      </div>

      <form class="sign-up" @submit.prevent="handleSignUp" action="#">
        <h2>Crear Cuenta</h2>
        <span>Usa tu email para el registro</span>
        <input v-model="username" type="text" placeholder="Nombre" required />
        <input v-model="email" type="email" placeholder="Email" required />
        <input v-model="password" type="password" placeholder="Contraseña" required />
        <button  type="submit">Registrarse</button>
        <button class="mobile-btn" @click="signUp = false">¿Ya tienes cuenta? Entra</button>
        <!-- Los mensajes de error y éxito se manejan con SweetAlerts -->
      </form>

      <form class="sign-in" @submit.prevent="handleLogin" action="#">
        <h2>Iniciar Sesión</h2>
        <span>Usa tu cuenta</span>
        <input v-model="uid" type="text" placeholder="Email o Username" required />
        <input v-model="password" type="password" placeholder="Contraseña" required />
        <a href="#">¿Olvidaste tu contraseña?</a>
        <button type="submit">Entrar</button>
        <button class="mobile-btn" @click="signUp = true">¿No tienes cuenta? Regístrate</button>
        <!-- Los mensajes de error y éxito se manejan con SweetAlerts -->
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import api from '@/services/api';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2'; // Importar SweetAlert2

const signUp = ref(false);
const uid = ref('');
const password = ref('');
const username = ref(''); // Para registro
const email = ref(''); // Para registro
const router = useRouter();

// Función para manejar el login
const handleLogin = async () => {
  try {
    const response = await api.post('/api/users/login', {
      uid: uid.value,
      password: password.value,
    });

    if (response.status === 200) {
      // SweetAlert de bienvenida
      await Swal.fire({
        title: '¡Bienvenido!',
        text: 'Has iniciado sesión correctamente.',
        icon: 'success',
        confirmButtonText: 'Aceptar'
      });
      // Guardar usuario en localStorage
      localStorage.setItem('user', JSON.stringify(response.data.user));
      // Redirigir al dashboard con el ID del usuario
      router.push(`/dashboard/${response.data.user.id}`);
    }
  } catch (err) {
    let errorMessage = 'Usuario o clave incorrectas.';
    if (err.response) {
      if (err.response.status === 400) {
        errorMessage = 'UID y contraseña son requeridos';
      } else if (err.response.status === 401) {
        errorMessage = 'Usuario o clave incorrectas.';
      } else {
        errorMessage = 'Error del servidor';
      }
    } else {
      errorMessage = 'Error de conexión';
    }
    // SweetAlert de error
    await Swal.fire({
      title: 'Error',
      text: errorMessage,
      icon: 'error',
      confirmButtonText: 'Aceptar'
    });
  }
};

// Función para manejar el registro
// Función para manejar el registro
const handleSignUp = async () => {
  try {
    const response = await api.post('/api/users', {  // Ruta correcta: '/api/users'
      username: username.value,
      email: email.value,
      password: password.value,
    });

    if (response.status === 201) {
      await Swal.fire({
        title: '¡Registro exitoso!',
        text: response.data.message || 'Usuario registrado correctamente.',
        icon: 'success',
        confirmButtonText: 'Aceptar'
      });
      signUp.value = false;
    }
  } catch (err) {
    let errorMessage = 'Error al registrar usuario';
    if (err.response) {
      if (err.response.status === 422) {
        // Maneja errores de validación específicos
        const errors = err.response.data.errors;
        if (errors) {
          errorMessage = Object.values(errors).flat().join('\n');  // Muestra errores detallados
        } else {
          errorMessage = err.response.data.message || 'Datos inválidos';
        }
      } else if (err.response.status === 400) {
        errorMessage = 'Datos requeridos faltantes';
      } else {
        errorMessage = 'Error del servidor';
      }
    } else {
      errorMessage = 'Error de conexión';
    }
    await Swal.fire({
      title: 'Error',
      text: errorMessage,
      icon: 'error',
      confirmButtonText: 'Aceptar'
    });
  }
};
</script>

<style scoped>
/* Tu CSS original permanece intacto */
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
}

#app {
  font-family: 'Tahoma', sans-serif;
  min-height: 100vh;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  box-sizing: border-box;
}

.container {
  background-color: #fff;
  border-radius: 10px;
  box-shadow: 0 14px 28px rgba(0,0,0,0.1), 0 10px 10px rgba(0,0,0,0.1);
  position: relative;
  overflow: hidden;
  width: 768px;
  max-width: 100%;
  min-height: 480px;
}

h2 {
  font-weight: bold;
  margin: 0 0 10px;
}

span {
  font-size: 12px;
  margin-bottom: 15px;
}
.btnReg  {
  color: #fff ;
}

a {
  color: #333;
  font-size: 14px;
  text-decoration: none;
  margin: 15px 0;
}

button {
  border-radius: 20px;
  border: 1px solid #009345;
  background-color: #009345;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: bold;
  padding: 12px 45px;
  letter-spacing: 1px;
  text-transform: uppercase;
  transition: transform 80ms ease-in;
  cursor: pointer;
  margin-top: 10px;
}

button:active {
  transform: scale(0.95);
}

button.invert {
  background-color: transparent;
  border-color: #FFFFFF;
}

form {
  background-color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 0 50px;
  height: 100%;
  text-align: center;
  position: absolute;
  top: 0;
  width: 50%;
  transition: all 0.6s ease-in-out;
  box-sizing: border-box;
}

input {
  background-color: #eee;
  border: none;
  padding: 12px 15px;
  margin: 8px 0;
  width: 100%;
  border-radius: 5px;
}

.sign-in {
  left: 0;
  z-index: 2;
}

.sign-up {
  left: 0;
  opacity: 0;
  z-index: 1;
}

.sign-up-active .sign-in {
  transform: translateX(100%);
}

.sign-up-active .sign-up {
  transform: translateX(100%);
  opacity: 1;
  z-index: 5;
}

.overlay-container {
  position: absolute;
  top: 0;
  left: 50%;
  width: 50%;
  height: 100%;
  overflow: hidden;
  transition: transform 0.6s ease-in-out;
  z-index: 100;
}

.sign-up-active .overlay-container {
  transform: translateX(-100%);
}

.overlay {
  background: linear-gradient(to right, #7FD625, #009345);
  color: #FFFFFF;
  position: relative;
  left: -100%;
  height: 100%;
  width: 200%;
  transform: translateX(0);
  transition: transform 0.6s ease-in-out;
}

.sign-up-active .overlay {
  transform: translateX(50%);
}

.overlay-left, .overlay-right {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 0 40px;
  text-align: center;
  top: 0;
  height: 100%;
  width: 50%;
  box-sizing: border-box;
  transition: transform 0.6s ease-in-out;
}

.overlay-left {
  transform: translateX(-20%);
}

.sign-up-active .overlay-left {
  transform: translateX(0);
}

.overlay-right {
  right: 0;
  transform: translateX(0);
}

.sign-up-active .overlay-right {
  transform: translateX(20%);
}

.mobile-btn {
  display: none;
  background: transparent;
  color: #009345;
  border: none;
  margin-top: 20px;
  text-transform: none;
  font-weight: normal;
}

@media (max-width: 600px) {
  .container {
    min-height: 550px;
  }

  .overlay-container {
    display: none;
  }

  form {
    width: 100%;
  }

  .sign-up-active .sign-in {
    transform: translateX(-100%);
    opacity: 0;
  }

  .sign-up-active .sign-up {
    transform: translateX(0);
    opacity: 1;
  }

  .mobile-btn {
    display: block;
  }
}
</style>