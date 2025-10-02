import React, { useState, useEffect } from "react";
import "./App.css";

type Question = {
  pregunta: string;
  opciones: string[];
  respuesta: string;
};

// === Tus 40 preguntas ===
const preguntasCompleto: Question[] = [
  { pregunta: "¿Qué grupo español cantaba 'Insurrección'?", opciones: ["El Último de la Fila", "Radio Futura", "Héroes del Silencio", "Los Secretos"], respuesta: "El Último de la Fila" },
  { pregunta: "¿Qué cantante madrileña hizo famoso el tema 'Como una ola'?", opciones: ["Isabel Pantoja", "Rocío Jurado", "Massiel", "Karina"], respuesta: "Rocío Jurado" },
  // ... (resto de tus preguntas)
];

// === util: función para barajar arrays ===
function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function App(): JSX.Element {
  const [preguntas, setPreguntas] = useState<Question[]>([]);
  const [indice, setIndice] = useState(0);
  const [puntuacion, setPuntuacion] = useState(0);
  const [terminado, setTerminado] = useState(false);

  // Temporizador global (2 minutos)
  const [timeLeft, setTimeLeft] = useState(120); // 120 segundos
  const [gameOver, setGameOver] = useState(false);

  // Barajar preguntas al inicio
  useEffect(() => {
    const mezcladas = shuffleArray(
      preguntasCompleto.map((q) => ({
        ...q,
        opciones: shuffleArray(q.opciones)
      }))
    );
    setPreguntas(mezcladas);
  }, []);

  // Temporizador
  useEffect(() => {
    if (timeLeft <= 0) {
      setGameOver(true);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const manejarRespuesta = (opcion: string) => {
    if (preguntas.length === 0) return;

    const opcionClean = opcion.trim().toLowerCase();
    const correctaClean = preguntas[indice].respuesta.trim().toLowerCase();

    if (opcionClean === correctaClean) {
      setPuntuacion((p) => p + 1);
    }

    const siguiente = indice + 1;
    if (siguiente < preguntas.length) {
      setIndice(siguiente);
    } else {
      setTerminado(true);
    }
  };

  const reiniciarJuego = () => {
    const mezcladas = shuffleArray(
      preguntasCompleto.map((q) => ({
        ...q,
        opciones: shuffleArray(q.opciones)
      }))
    );
    setPreguntas(mezcladas);
    setIndice(0);
    setPuntuacion(0);
    setTerminado(false);
    setTimeLeft(120);
    setGameOver(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  // Si se acaba el tiempo => mensaje de game over
  if (gameOver) {
    return (
      <div className="game-over">
        <h1>💀 Listillos, habéis palmaooo! 💀</h1>
        <button onClick={reiniciarJuego}>Reintentar</button>
      </div>
    );
  }

  if (preguntas.length === 0) return <div>Cargando...</div>;

  return (
    <div className="app-container">
      <h1>🎉 Trivial de los 80 🎶</h1>
      <div className="timer">⏰ Tiempo: {formatTime(timeLeft)}</div>

      {!terminado ? (
        <div>
          <h2>{preguntas[indice].pregunta}</h2>
          <div className="opciones">
            {preguntas[indice].opciones.map((opcion, i) => (
              <button key={i} onClick={() => manejarRespuesta(opcion)}>
                <strong style={{ marginRight: 8 }}>
                  {String.fromCharCode(65 + i)}.
                </strong>
                {opcion}
              </button>
            ))}
          </div>
          <p style={{ marginTop: 12 }}>
            Pregunta {indice + 1} / {preguntas.length}
          </p>
        </div>
      ) : (
        <div>
          <h2>
            Has acertado {puntuacion} de {preguntas.length} preguntas
          </h2>
          <button onClick={reiniciarJuego}>Jugar de nuevo</button>
        </div>
      )}
    </div>
  );
}
