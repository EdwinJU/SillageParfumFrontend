import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [tareas, setTareas] = useState([]);
  const [nombreNuevaTarea, setNombreNuevaTarea] = useState('');

  useEffect(() => {
    obtenerTareas();
  }, []);

  // --- GET: Leer tareas ---
  const obtenerTareas = async () => {
    try {
      const response = await fetch('https://localhost:7290/api/tareas');
      if (response.ok) {
        const data = await response.json();
        setTareas(data);
      }
    } catch (error) {
      console.error("Error al conectar con la API:", error);
    }
  };

  // --- POST: Crear nueva tarea ---
  const agregarTarea = async (e) => {
    e.preventDefault();
    if (nombreNuevaTarea.trim() === '') return;

    try {
      const response = await fetch('https://localhost:7290/api/tareas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: nombreNuevaTarea, estaCompletada: false })
      });

      if (response.ok) {
        setNombreNuevaTarea('');
        obtenerTareas();
      }
    } catch (error) {
      console.error("Error al crear la tarea:", error);
    }
  };

  // --- PUT: Actualizar estado (Completada/Pendiente) ---
  const toggleCompletada = async (tarea) => {
    try {
      const response = await fetch(`https://localhost:7290/api/tareas/${tarea.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        // Enviamos la misma tarea, pero invertimos el valor de 'estaCompletada'
        body: JSON.stringify({ 
          id: tarea.id, 
          nombre: tarea.nombre, 
          estaCompletada: !tarea.estaCompletada 
        })
      });

      // 204 NoContent significa que se actualizó bien en C#
      if (response.ok) obtenerTareas(); 
    } catch (error) {
      console.error("Error al actualizar la tarea:", error);
    }
  };

  // --- DELETE: Eliminar tarea ---
  const eliminarTarea = async (id) => {
    try {
      const response = await fetch(`https://localhost:7290/api/tareas/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) obtenerTareas();
    } catch (error) {
      console.error("Error al eliminar la tarea:", error);
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', fontFamily: 'Arial' }}>
      <h1>Mi Lista de Tareas</h1>
      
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
            <li 
              key={tarea.id} 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '10px',
                borderBottom: '1px solid #ccc',
                backgroundColor: tarea.estaCompletada ? '#000000' : 'hsl(0, 0%, 0%)'
              }}
            >
              <span 
                onClick={() => toggleCompletada(tarea)}
                style={{ 
                  cursor: 'pointer', 
                  textDecoration: tarea.estaCompletada ? 'line-through' : 'none',
                  flexGrow: 1
                }}
              >
                {tarea.estaCompletada ? '✅' : '⬜'} {tarea.nombre}
              </span>
              
              <button 
                onClick={() => eliminarTarea(tarea.id)}
                style={{ backgroundColor: '#ff4d4d', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer', borderRadius: '4px' }}
              >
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