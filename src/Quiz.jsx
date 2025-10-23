import React from "react";

function Quiz(props) {
  return (
    <div>
      <h1 className="quiz-h1">{props.question}</h1>
    </div>
  );
}

export default Quiz;
