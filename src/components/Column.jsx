import './Column.css';

function Column({ title, children, count }) {
  return (
    <div className="column">
      <h2 className="column__title">
        {title} 
        {count !== undefined && <span className="column__count">({count})</span>}
      </h2>
      <div className="column__content">
        {children}
      </div>
    </div>
  );
}

export default Column;