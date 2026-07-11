import React, { useState, useEffect } from 'react';
import './App.css';

// ⚠️ REEMPLAZA ESTA URL CON TU URL REAL DE API GATEWAY
const API_BASE_URL = "https://ble8o7g0yi.execute-api.us-west-2.amazonaws.com";

function App() {
  const [cursos, setCursos] = useState([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState(null);
  const [correo, setCorreo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  // Cargar la lista de cursos al abrir la aplicación
  useEffect(() => {
    // Nota: Si aún no tienes un endpoint para listar todos los cursos,
    // puedes simularlos aquí o llamar a tu Lambda de cursos si ya lo soporta.
    const cursosSimulados = [
      { id: "c1", nombre: "Introducción a Microservicios con AWS", descripcion: "Aprende Lambda, API Gateway y DynamoDB." },
      { id: "c2", nombre: "Desarrollo Frontend Moderno con React", descripcion: "Domina hooks, componentes y despliegues." },
      { id: "c3", nombre: "Arquitecturas Serverless Distribuidas", descripcion: "Diseño profundo de apps escalables en la nube." }
    ];
    setCursos(cursosSimulados);
  }, []);

  const manejarInscripcion = async (e) => {
    e.preventDefault();
    if (!correo || !cursoSeleccionado) {
      alert("Por favor selecciona un curso e introduce tu correo.");
      return;
    }

    setCargando(true);
    setMensaje('');

    try {
      // 1. Enviar/Verificar el usuario (UsuariosService)
      // En una arquitectura real usarías un POST, pero simulamos la consulta o creación base
      const resUsuario = await fetch(`${API_BASE_URL}/usuarios/${correo}`);
      const dataUsuario = await resUsuario.json();

      // 2. Registrar la inscripción (InscripcionesService)
      // Ajusta este flujo según cómo configuraste los métodos en tu API Gateway
      const resInscripcion = await fetch(`${API_BASE_URL}/inscripciones/${Date.now()}`, {
        method: 'POST', // O GET si tu laboratorio inicial solo acepta parámetros de prueba por URL
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          correo: correo,
          cursoId: cursoSeleccionado.id,
          fecha: new Date().toISOString()
        })
      });

      if (resInscripcion.ok || resUsuario.ok) {
        setMensaje(`¡Perfecto! Hemos registrado tu interés en "${cursoSeleccionado.nombre}". Te enviaremos la información detallada a ${correo}.`);
        setCorreo('');
        setCursoSeleccionado(null);
      } else {
        setMensaje("Hubo un problema al procesar la solicitud en el API Gateway.");
      }
    } catch (error) {
      console.error("Error conectando con los microservicios:", error);
      setMensaje("Error de conexión. Asegúrate de haber habilitado CORS en tu API Gateway.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={{ padding: '30px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <header style={{ borderBottom: '2px solid #232f3e', paddingBottom: '10px', marginBottom: '30px' }}>
        <h1 style={{ color: '#232f3e' }}>Plataforma de Inscripción de Cursos</h1>
        <p style={{ color: '#666' }}>Arquitectura de Microservicios Distribuidos (AWS)</p>
      </header>

      <main>
        {/* Catálogo de Cursos */}
        <section style={{ marginBottom: '40px' }}>
          <h2>Cursos Disponibles</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {cursos.map(curso => (
              <div 
                key={curso.id} 
                onClick={() => setCursoSeleccionado(curso)}
                style={{
                  border: cursoSeleccionado?.id === curso.id ? '2px solid #ff9900' : '1px solid #ccc',
                  padding: '15px',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  backgroundColor: cursoSeleccionado?.id === curso.id ? '#fff9f0' : '#fff',
                  transition: '0.2s'
                }}
              >
                <h3>{curso.nombre}</h3>
                <p>{curso.descripcion}</p>
                <small style={{ color: '#ff9900', fontWeight: 'bold' }}>
                  {cursoSeleccionado?.id === curso.id ? "✓ Seleccionado" : "Haga clic para seleccionar"}
                </small>
              </div>
            ))}
          </div>
        </section>

        {/* Formulario de Acción */}
        {cursoSeleccionado && (
          <section style={{ background: '#f4f4f4', padding: '20px', borderRadius: '5px' }}>
            <h3>Solicitar Información de: <span style={{ color: '#ff9900' }}>{cursoSeleccionado.nombre}</span></h3>
            <form onSubmit={manejarInscripcion} style={{ marginTop: '15px' }}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>Tu Correo Electrónico:</label>
                <input 
                  type="email" 
                  value={correo} 
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="ejemplo@correo.com" 
                  required 
                  style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>
              <button 
                type="submit" 
                disabled={cargando}
                style={{
                  background: '#ff9900', 
                  color: 'white', 
                  border: 'none', 
                  padding: '10px 200px', 
                  borderRadius: '5px', 
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  width: '100%'
                }}
              >
                {cargando ? "Procesando..." : "Enviar Información e Inscribirme"}
              </button>
            </form>
          </section>
        )}

        {/* Retroalimentación al usuario */}
        {mensaje && (
          <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#e7f4e4', borderLeft: '5px solid #2e7d32', color: '#1b5e20', borderRadius: '4px' }}>
            {mensaje}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;