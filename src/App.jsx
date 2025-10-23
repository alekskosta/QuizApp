import React, { useState, useEffect, useCallback } from "react";
import Quiz from "./Quiz";
import Spor from "./Spor";
import { decode } from "html-entities";
import "./App.css";

const API_URL =
  "https://opentdb.com/api.php?amount=5&category=12&difficulty=easy&type=multiple";

const FALLBACK = [
  {
    question: "Hvem er kjent som 'The King of Pop'?",
    correct_answer: "Michael Jackson",
    incorrect_answers: ["Prince", "Elvis Presley", "Justin Timberlake"],
  },
  {
    question: "Hvilket band lagde albumet 'OK Computer'?",
    correct_answer: "Radiohead",
    incorrect_answers: ["Coldplay", "Muse", "Blur"],
  },
  {
    question: "Hvem komponerte 'Clair de Lune'?",
    correct_answer: "Claude Debussy",
    incorrect_answers: ["Erik Satie", "Maurice Ravel", "Frédéric Chopin"],
  },
  {
    question: "Kiasmos består av Ólafur Arnalds og ...?",
    correct_answer: "Janus Rasmussen",
    incorrect_answers: ["Nils Frahm", "Jon Hopkins", "Ben Frost"],
  },
  {
    question: "Four Tet sitt egentlige navn er?",
    correct_answer: "Kieran Hebden",
    incorrect_answers: ["Tom Jenkinson", "Richard D. James", "Daniel Avery"],
  },
];

function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

function App() {
  const [loading, setLoading] = useState(true);
  const [quizData, setQuizData] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [answersChecked, setAnswersChecked] = useState(false);
  const [score, setScore] = useState(0); // ✅ start som tall
  const [show, setShow] = useState(false);
  const [start, setStart] = useState(false);
  const [error, setError] = useState("");

  const normalize = (results) =>
    results.map((item) => ({
      ...item,
      options: shuffleArray([item.correct_answer, ...item.incorrect_answers]),
    }));

  const fetchQuiz = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000); // 12s timeout

      const res = await fetch(API_URL, {
        method: "GET",
        mode: "cors",
        cache: "no-store",
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
      });

      clearTimeout(timeout);

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();

      // OpenTDB-sjekk: 0=OK
      if (typeof data.response_code !== "number" || data.response_code !== 0) {
        throw new Error(`OpenTDB response_code=${data.response_code}`);
      }
      if (!Array.isArray(data.results) || data.results.length === 0) {
        throw new Error("No results from API");
      }

      const prepared = normalize(data.results);
      setQuizData(prepared);
      setSelectedOptions(Array(prepared.length).fill(null));
    } catch (err) {
      console.error("Error fetching quiz data:", err);
      // Vis menneskelig feilmelding
      setError(
        "Klarte ikke å hente spørsmål akkurat nå. Sjekk nettverket/adblock – eller prøv igjen."
      );

      // Valgfritt: bruk fallback slik at appen fungerer uten nett/API
      const preparedFallback = normalize(FALLBACK);
      setQuizData(preparedFallback);
      setSelectedOptions(Array(preparedFallback.length).fill(null));
    } finally {
      setLoading(false);
      setAnswersChecked(false);
      setShow(false);
      setScore(0);
    }
  }, []);

  useEffect(() => {
    fetchQuiz();
  }, [fetchQuiz]);

  const handleOptionClick = (questionIndex, optionIndex) => {
    if (answersChecked) return;
    setSelectedOptions((prev) => {
      const next = [...prev];
      next[questionIndex] =
        next[questionIndex] === optionIndex ? null : optionIndex;
      return next;
    });
  };

  function handleStart() {
    setStart(true);
  }

  function handleEnd() {
    setStart(false);
  }

  const checkAnswers = () => {
    const newScore = selectedOptions.reduce((acc, selected, idx) => {
      const q = quizData[idx];
      if (!q) return acc;
      const correctIndex = q.options.findIndex(
        (opt) => opt === q.correct_answer
      );
      return acc + (selected === correctIndex ? 1 : 0);
    }, 0);
    setScore(newScore);
    setAnswersChecked(true);
    setShow(true);
  };

  const restartQuiz = async () => {
    await fetchQuiz();
  };

  const decodeOptions = (options, questionIndex) => {
    const correctAnswer = quizData[questionIndex].correct_answer;
    const correctOptionIndex = options.findIndex((o) => o === correctAnswer);

    return options.map((option, index) => (
      <Spor
        key={index}
        id={index}
        text={decode(option)}
        isSelected={selectedOptions[questionIndex] === index}
        isCorrect={index === correctOptionIndex}
        answersChecked={answersChecked}
        onClick={() => handleOptionClick(questionIndex, index)}
        disabled={answersChecked}
      />
    ));
  };

  const quizElements = quizData.map((item, index) => {
    const decodedQuestion = decode(item.question);
    return (
      <div key={index} className="quiz-container">
        <Quiz question={decodedQuestion} />
        <div className="quiz-buttons">{decodeOptions(item.options, index)}</div>
      </div>
    );
  });

  return (
    <>
      {loading ? (
        <div className="container">
          <h1>Loading...</h1>
        </div>
      ) : (
        <>
          {!!error && (
            <div className="container">
              <p className="container-error">{error}</p>
            </div>
          )}

          {start ? (
            <div className="second-container">
              <div className="third-container">{quizElements}</div>
              <div className="bottom-container">
                <div className="bottom-items">
                  {show && (
                    <div className="bottom-score">
                      <h3>
                        You scored {score} / {quizData.length} correct answers
                      </h3>
                    </div>
                  )}
                  <div className="bottom-buttons">
                    <button
                      onClick={show ? restartQuiz : checkAnswers}
                      disabled={answersChecked && !show}
                    >
                      {show ? "Play Again" : "Check Answers"}
                    </button>
                    <button onClick={handleEnd}>End Game</button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="container">
              <h1>Quizzikaal</h1>
              <p>Do you know your music?</p>
              <button onClick={handleStart}>Start Quiz</button>
            </div>
          )}
        </>
      )}
    </>
  );
}

export default App;
