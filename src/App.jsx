import { useState, useEffect } from 'react';
import { FaCog } from 'react-icons/fa';
import { topKeys, middleKeys, bottomKeys, tilesLength } from './keys'
    
function App() {
  const [solution, setSolution] = useState('');
  const [guesses, setGuesses] = useState(Array(6).fill(null))
  const [currentGuess, setCurrentGuess] = useState('')
  const [gameOver, setGameOver] = useState(false)
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [darkMode, setDarkMode] = useState(false)
  
  useEffect(() => {
    const handleType = (event) => {
      if(gameOver) return
      
      if(event.key === 'Backspace') {
        setCurrentGuess(currentGuess.slice(0, -1))
        return
      }
      
      if(event.key === 'Enter') {
        handleSubmit()
        return
      }
      
      if (/^[a-zA-Z]$/.test(event.key) && currentGuess.length < tilesLength) {
      setCurrentGuess((prev) => prev + event.key.toLowerCase());
    }
    }
    
    window.addEventListener('keydown', handleType);
    return () => window.removeEventListener('keydown', handleType);
  }, [currentGuess, gameOver, solution])
  
  useEffect(() => {
  async function getValidWord() {
    let word = '';
    let isValid = false;

    while (!isValid) {
      const res = await fetch('https://random-words-api.kushcreates.com/api?language=en&category=wordle&length=5&words=1&type=lowercase');
      const data = await res.json();
      word = data[0].word;

      const dictRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
      isValid = dictRes.ok;
    }

    setSolution(word.toLowerCase());
  }

  getValidWord();
}, []);

  function KeyBoard({setCurrentGuess, handleSubmit, gameOver}) {
    const handleClick = (letter) => {
      if(gameOver) return 
      if(letter === 'DEL') {
        setCurrentGuess(prev => prev.slice(0, -1))
        return
      }
      if(letter === "Enter") {
        handleSubmit()
        return
      }
      setCurrentGuess(prev => {
      if (prev.length < tilesLength) {
        return prev + letter.toLowerCase();
      }
      return prev;
     });

    }
    
    return (
      <div className="keyboard">
        <div className="topKeys">
          {topKeys.map(({key}) => (
            (
            <div className="box" onClick={() => handleClick(key)} key={key}>
                {key}
            </div>
            )
          ))}
          </div>
        <div className="middleKeys">
          {middleKeys.map(({key}) => (
            (
            <div className="box" onClick={() => handleClick(key)} key={key}>
                {key}
            </div>
            )
          ))}
          </div>
        <div className="bottomKeys">
          {bottomKeys.map(({key}) => (
            (
            <div className="box" onClick={() => handleClick(key)} key={key}>
                {key}
            </div>
            )
          ))}
          </div>
      </div>
    )
  }

  
  async function handleSubmit() {
  if (currentGuess.length !== tilesLength) return;

  setLoading(true);

  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${currentGuess}`);

    if (!response.ok) {
      setResult({ exists: false });

      // Trigger board shake
      const board = document.querySelector('.board');
      board.classList.add('shake');
      setTimeout(() => board.classList.remove('shake'), 400); // match duration

      setLoading(false);
      return;
    }

    const data = await response.json();
    setResult({ exists: true, data });

    const newGuesses = [...guesses];
    newGuesses[guesses.findIndex(val => val == null)] = currentGuess;
    setGuesses(newGuesses);
    setCurrentGuess('');

    const isCorrect = solution.toLowerCase() === currentGuess.toLowerCase();
    if (isCorrect) setGameOver(true);
  } catch (error) {
    console.error('Error checking word:', error);
    setResult({ exists: false });

    const board = document.querySelector('.board');
    board.classList.add('shake');
    setTimeout(() => board.classList.remove('shake'), 400);
  } finally {
    setLoading(false);
  }
}

  
  async function restartGame() {
  try {
    const res = await fetch('https://random-word-api.herokuapp.com/word?length=5');
    const [word] = await res.json();
    setSolution(word.toLowerCase());
  } catch (error) {
    console.error("Failed to fetch word:", error);
    setSolution('apple'); // fallback word
  }

  setGuesses(Array(6).fill(null));
  setCurrentGuess('');
  setGameOver(false);
  setResult(null);
  setLoading(false);
  setShowSolution(false);
}

  
  function handleShowSolution() {
    setShowSolution(prev => !prev)
  }
  
  
  return (
    <div className="active">
      <h1 style={{textAlign: "center"}}>wordle game</h1>
      <FaCog className="spin" size={40} 
      onClick={() => {
          document.body.classList.toggle('active')
          setDarkMode(prev => !prev)
        }}
       />
      <div className={!darkMode ? "board" : "board active"}>
        {guesses.map((guess, i) => {
          const isCurrentGuess = i === guesses.findIndex(val => val == null)
          return (
            <Line guess={isCurrentGuess ? currentGuess : guess ?? ''} 
              key={`guess-${i}`}
              isFinal={!isCurrentGuess && guess != null}
              solution={solution}
              />
          )
        })}
      </div>
      <KeyBoard 
        gameOver={gameOver} 
        handleSubmit={handleSubmit} 
        setCurrentGuess={setCurrentGuess}/>
      <button onClick={restartGame}>Restart</button>
      <button onClick={handleShowSolution}>view solution</button>
      {showSolution && <p>{solution}</p>}
    </div>
  )
}



function Line({ guess, isFinal, solution }) {
  let tiles = [];
  for(let i = 0; i < tilesLength; i++) {
    let className = 'tile';
    
    if(isFinal) {
      if(guess[i] === solution[i]) {
        className += ' correct'
      }else if(solution.includes(guess[i])) {
        className += ' close'
      } else {
        className += ' incorrect'
      }
    }
    tiles.push(<div key={i} className={className}>{guess[i]}</div>)
  }
  
  return (
    <div className="row">
      {tiles}
    </div>
  )
}

export default App;


