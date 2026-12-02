// Индикатор загрузки
function Loader({ text = 'Loading...' }) {
  return (
    <p className="loader" role="status">
      <span className="spinner" /> {text}
    </p>
  )
}

export default Loader
