let sudokuElement = document.getElementById("sudoku");
let data = [5,3,0,6,0,0,0,9,8,0,7,0,1,9,5,0,0,0,0,0,0,0,0,0,0,6,0,8,0,0,4,0,0,7,0,0,0,6,0,8,0,3,0,2,0,0,0,3,0,0,1,0,0,6,0,6,0,0,0,0,0,0,0,0,0,0,4,1,9,0,8,0,2,8,0,0,0,5,0,7,9];
let board = Array.from(data);
let activeCell = {i: -1, j: -1};
let updateHTML = true;

function setup() {
    createHTMLStructure(sudokuElement);
    document.addEventListener("keydown", (e) => {
        if (activeCell.i == -1)
            return;
        let number = e.key.match(/[1-9]/) ? e.key : "";
        fillCell(number);
    });
}

function createHTMLStructure(parent) {
    for (let i = 0; i < 9; i++) {
        let bigBox = document.createElement("div");
        bigBox.classList.add("bigBox");
        for (let j = 0; j < 9; j++) {
            let littleBox = document.createElement("div");
            littleBox.classList.add("littleBox");
            if (data[i * 9 + j] == 0) {
                littleBox.addEventListener("click", () => {
                    activateCell(i, j);
                });
            } else {
                littleBox.innerText = data[i * 9 + j];
            }
            bigBox.appendChild(littleBox);
        }
        parent.appendChild(bigBox);
    }
    return parent;
}

function activateCell(i, j) {
    let elem = getElemFromIndex(i, j);
    if (activeCell.i != -1 && updateHTML) {
        let oldCell = getElemFromIndex(activeCell.i, activeCell.j);
        oldCell.classList.remove("selected");
    }
    activeCell = {i: i, j: j};
    if (updateHTML)        
        elem.classList.add("selected");
}

function fillCell(number) {
    let elem = getElemFromIndex(activeCell.i, activeCell.j);

    board[activeCell.i * 9 + activeCell.j] = number === "" ? 0 : +number;
    
    // console.log("is it valid? ", checkCell(activeCell.i, activeCell.j));

    if (updateHTML) {
        elem.innerText = number;
        elem.classList.remove("selected");
    }
    activeCell = {i: -1, j: -1};
    // return checkCell(activeCell.i, activeCell.j);
}

function getElemFromIndex(i, j) {
    let bigBox = Array.from(sudokuElement.children)[i];
    let elem = Array.from(bigBox.children)[j];
    return elem;
}

function getCellCoordsFromIndex(index) {
    let row = Math.floor(index / 9);
    let col = index % 9;
    let i = Math.floor(row / 3) * 3 + Math.floor(col / 3);
    let j = (row%3) * 3 + col%3;
    return [i, j];
}

function checkCell(i, j) {
    let index = i * 9 + j;
    number = board[index];
    if (number === 0)
        return true; // Pass.
    if (data[index] !== 0)
        return true; // Pass.

    // Check sub-cell. (i)
    for (let q = 0; q < 9; q++) {
        if (q === j)
            continue;
        else if (board[i * 9 + q] === number)
            return false; // Fail.
    }

    // Check row.
    let row = Math.floor(i/3) * 3 + Math.floor(j / 3);
    let initialIndex = [0, 3, 6, 27, 30, 33, 54, 57, 60][row];
    for (let k = 0; k < 3; k++) {
        for (let l = 0; l < 3; l++) {
            const checkIndex = k * 9 + l + initialIndex;
            if (checkIndex === index)
                continue;
            else if (board[checkIndex] === number)
                return false; // Fail.
        }
    }
    
    // Check column.
    let col = (i%3)*3 + j%3;
    initialIndex = [0,1,2,9,10,11,18,19,20][col];
    for (let k = 0; k < 3; k++) {
        for (let l = 0; l < 3; l++) {
            const checkIndex = k * 27 + l * 3 + initialIndex;
            if (checkIndex === index)
                continue;
            else if (board[checkIndex] === number)
                return false; // Fail.
        }
    }
    

    return true;
}

function showState(state) {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            activateCell(i, j);
            fillCell(state[i*9+j]);
        }
    }
}

function solve() {
    solved = false;
    iterations = 0;
    solutions = [];
    naiveApproach(0);
    console.log("Found solution in", iterations, "iterations");
    showState(solutions[0].state);
}

// let solved = false;
let solved = false;
let iterations = 0;
let solutions = [];
function naiveApproach(index) {
    if (index >= 80) {
        // solved = true;
        solutions.push({state: Array.from(board), steps: iterations});
        // console.log(board);
        return;
    }
    let [i, j] = getCellCoordsFromIndex(index);
    if (data[i * 9 + j] != 0) {
        naiveApproach(index + 1);
        return;
    }
    for (let m = 1; m < 10; m++) {
        if (solved)
            return;
        iterations++;
        activateCell(i, j);
        fillCell(m);
        if (checkCell(i, j)) { // If it's valid, go to the next cell.
            naiveApproach(index + 1);
        }
    }
    if (!solved) {        
        activateCell(i, j);
        fillCell("");
    }
    return;


    // for (let m = 0; m < 81; m++) {
    //     if (data[m] !== 0)
    //         continue;

    //     let [i, j] = getCellCoordsFromIndex(m);

    //     for (let n = 0; n < 9; n++) {
    //         activateCell(getElemFromIndex(i, j), i, j);
    //         fillCell(n);
    //     }
    // }
}