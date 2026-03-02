import { useState, useEffect } from 'react'
import './App.css'

// ⚠️ CAMBIA EL PUERTO AQUÍ POR EL DE TU SWAGGER
const API_URL = 'https://localhost:7290/api'; 

function App() {
  // --- Estados de Autenticación ---
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [esRegistro, setEsRegistro] = useState(false); // Para alternar entre Login y Registro
  const [mensajeAuth, setMensajeAuth] = useState('');

  // --- Estados de Tareas ---
  const [tareas, setTareas] = useState([]);
  const [nombreNuevaTarea, setNombreNuevaTarea] = useState('');

  // Si hay un token, cargamos las tareas automáticamente
  useEffect(() => {
    if (token) {
      obtenerTareas();
    }
  }, [token]);

  // ==========================================
  //         LÓGICA DE AUTENTICACIÓN
  // ==========================================
  const manejarAuth = async (e) => {
    e.preventDefault();
    setMensajeAuth('');

    const endpoint = esRegistro ? '/auth/registrar' : '/auth/login';
    
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        if (esRegistro) {
          setMensajeAuth('¡Registro exitoso! Ahora puedes iniciar sesión.');
          setEsRegistro(false); // Lo pasamos a la pantalla de login
        } else {
          // Si es Login exitoso, guardamos el token
          setToken(data.token);
          localStorage.setItem('token', data.token);
        }
      } else {
        setMensajeAuth(data.mensaje || 'Error en la autenticación. Revisa tus datos.');
      }
    } catch (error) {
      console.error("Error:", error);
      setMensajeAuth('Error de conexión con el servidor.');
    }
  };

  const cerrarSesion = () => {
    setToken('');
    localStorage.removeItem('token');
    setTareas([]);
  };

  // ==========================================
  //         LÓGICA DE TAREAS (CON TOKEN)
  // ==========================================
  
  // Función auxiliar para no repetir los headers en cada petición
  const obtenerHeaders = () => {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` // ¡Aquí enviamos el Gafete!
    };
  };

  const obtenerTareas = async () => {
    try {
      const response = await fetch(`${API_URL}/tareas`, { headers: obtenerHeaders() });
      if (response.ok) {
        const data = await response.json();
        setTareas(data);
      } else if (response.status === 401) {
        cerrarSesion(); // Si el token expiró o es inválido, lo sacamos
      }
    } catch (error) {
      console.error("Error al obtener tareas:", error);
    }
  };

  const agregarTarea = async (e) => {
    e.preventDefault();
    if (nombreNuevaTarea.trim() === '') return;

    try {
      const response = await fetch(`${API_URL}/tareas`, {
        method: 'POST',
        headers: obtenerHeaders(),
        body: JSON.stringify({ nombre: nombreNuevaTarea, estaCompletada: false })
      });
      if (response.ok) {
        setNombreNuevaTarea('');
        obtenerTareas();
      }
    } catch (error) {}
  };

  const toggleCompletada = async (tarea) => {
    try {
      const response = await fetch(`${API_URL}/tareas/${tarea.id}`, {
        method: 'PUT',
        headers: obtenerHeaders(),
        body: JSON.stringify({ id: tarea.id, nombre: tarea.nombre, estaCompletada: !tarea.estaCompletada })
      });
      if (response.ok) obtenerTareas(); 
    } catch (error) {}
  };

  const eliminarTarea = async (id) => {
    try {
      const response = await fetch(`${API_URL}/tareas/${id}`, {
        method: 'DELETE',
        headers: obtenerHeaders()
      });
      if (response.ok) obtenerTareas();
    } catch (error) {}
  };

  // ==========================================
  //                INTERFAZ VISUAL
  // ==========================================

  // PANTALLA 1: Si NO hay token, mostramos Login/Registro
  if (!token) {
    return (
      <div style={{ maxWidth: '400px', margin: '50px auto', fontFamily: 'Arial', textAlign: 'center' }}>
        <h2>{esRegistro ? 'Crear una Cuenta' : 'Iniciar Sesión'}</h2>
        
        <form onSubmit={manejarAuth} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input 
            type="email" 
            placeholder="Correo electrónico" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required
            style={{ padding: '10px' }}
          />
          <input 
            type="password" 
            placeholder="Contraseña" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required
            style={{ padding: '10px' }}
          />
          <button type="submit" style={{ padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', cursor: 'pointer' }}>
            {esRegistro ? 'Registrarme' : 'Entrar'}
          </button>
        </form>

        <p style={{ color: 'red', marginTop: '10px' }}>{mensajeAuth}</p>

        <button 
          onClick={() => { setEsRegistro(!esRegistro); setMensajeAuth(''); }} 
          style={{ marginTop: '20px', background: 'none', border: 'none', color: 'blue', cursor: 'pointer', textDecoration: 'underline' }}>
          {esRegistro ? '¿Ya tienes cuenta? Inicia sesión aquí' : '¿No tienes cuenta? Regístrate aquí'}
        </button>
      </div>
    );
  }

  // PANTALLA 2: Si SÍ hay token, mostramos las Tareas
  return (
    <div style={{ maxWidth: '500px', margin: '20px auto', fontFamily: 'Arial' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Mi Lista de Tareas</h2>
        <button onClick={cerrarSesion} style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Cerrar Sesión
        </button>
      </div>
      
      <form onSubmit={agregarTarea} style={{ display: 'flex', marginBottom: '20px' }}>
        <input 
          type="text" 
          placeholder="Nueva tarea..." 
          value={nombreNuevaTarea}
          onChange={(e) => setNombreNuevaTarea(e.target.value)}
          style={{ flexGrow: 1, padding: '10px', fontSize: '16px' }}
        />
        <button type="submit" style={{ padding: '10px 20px', marginLeft: '10px', cursor: 'pointer' }}>
          Agregar
        </button>
      </form>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {tareas.length === 0 ? (
          <p>No hay tareas. ¡Agrega una!</p>
        ) : (
          tareas.map((tarea) => (
            <li key={tarea.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderBottom: '1px solid #ccc', backgroundColor: tarea.estaCompletada ? '#000000' : '#000000' }}>
              <span onClick={() => toggleCompletada(tarea)} style={{ cursor: 'pointer', textDecoration: tarea.estaCompletada ? 'line-through' : 'none', flexGrow: 1 }}>
                {tarea.estaCompletada ? '✅' : '⬜'} {tarea.nombre}
              </span>
              <button onClick={() => eliminarTarea(tarea.id)} style={{ backgroundColor: '#ff4d4d', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer', borderRadius: '4px' }}>
                Borrar
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}

export default App