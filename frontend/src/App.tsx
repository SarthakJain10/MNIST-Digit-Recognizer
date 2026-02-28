import './App.css'
import Canvas from './Canvas'

function App() {
  return (
    <div className="page">
      <div className="card glass">
        <div className="header">
          <h1 className="title">Digit Recognizer</h1>
          <p className="subtitle">Draw a digit (0–9) and let the model guess</p>
        </div>

        <Canvas />

        <footer className="footer">
          Built with CNN + FastAPI
        </footer>
      </div>
    </div>
  )
}

export default App