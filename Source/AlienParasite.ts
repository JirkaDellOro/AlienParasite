type Probability = number;
type Probabilities = { [id: number]: Probability };

// Expected number of infections after each cycle for a parasite that avoids reinfections.
const expectedInfectionsByCycle: number[] = [
  0.000, 1.000, 2.000, 2.500, 3.250, 3.625, 4.063, 4.531, 4.891, 5.195, 5.535,
  5.830, 6.103, 6.379, 6.619, 6.860, 7.088, 7.307, 7.515, 7.722, 7.915
];

let crewSize: number;
do
  crewSize = Math.floor(Number(prompt("Enter the size of the crew between 6 and 20", "10")));
while (isNaN(crewSize) || crewSize < 6 || crewSize > 20);

new Station(crewSize, 3);