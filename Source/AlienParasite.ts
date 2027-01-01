type Probability = number;
type Probabilities = { [id: number]: Probability };
type PrivateProbabilities = { [id: number]: Probability | undefined };

// Expected number of infections after each cycle for a parasite that avoids reinfections.
const expectedInfectionsByCycle: number[] = [
  0.000, 1.000, 2.000, 2.500, 3.250, 3.625, 4.063, 4.531, 4.891, 5.195, 5.535,
  5.830, 6.103, 6.379, 6.619, 6.860, 7.088, 7.307, 7.515, 7.722, 7.915
];

let crewSize: number;
do
  crewSize = Math.floor(Number(prompt("Enter the size of the crew between 6 and 20", "10")));
while (isNaN(crewSize) || crewSize < 6 || crewSize > 20);

let ammo: number = 3;
let wins: number = 0;
let losses: number = 0;
// let nSimulations: number = 1;
// let collapsed: boolean = false;
let nSimulations: number = 1000;
let collapsed: boolean = true;

for (let i = 0; i < nSimulations; i++) {
  const station: Station = new Station(crewSize, ammo);

  collapsed ? console.groupCollapsed("Details") : console.group("Details");
  let result: { [key: string]: number } = station.simulate(collapsed);
  console.groupEnd()

  let win: boolean = (result["Result"] == 1);
  if (win) {
    console.log(result);
    wins++;
  } else {
    console.error(result);
    losses++;
  }

  console.log("Statistic wins", wins, "losses", losses);

}