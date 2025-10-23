import React from "react";

function Spor(props) {
  const { isSelected, isCorrect, onClick, answersChecked } = props;

  const styles = {
    backgroundColor:
      answersChecked && isCorrect
        ? "#E7F59E"
        : isSelected
        ? "#D5573B"
        : "#B1DDF1",
    fontWeight: answersChecked && isCorrect ? "bold" : "normal",
    border: answersChecked && isCorrect ? "4px solid green" : "none",
  };

  return (
    <button
      className={`${isSelected ? "held" : ""}`}
      onClick={onClick}
      style={styles}
    >
      {props.text}
    </button>
  );
}

export default Spor;
