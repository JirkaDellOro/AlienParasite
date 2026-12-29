class Station {
  public crew: Member[] = [];
  private chain: Member[] = [];
  private carrier: Member;
  private ammo: number;
  private testsUsed: number = 0;
  private infectionCycleOffset: number = 0;

  public constructor(_crewSize: number, _maxAmmo: number) {
    this.ammo = _maxAmmo;
    this.createCrew(_crewSize);

    this.carrier = this.crew[Math.floor(Math.random() * this.crew.length)];

    console.warn(`Station simulation starts with members = ${_crewSize} ammo = ${this.ammo}`);
    this.simulate();
  }

  private createCrew(_crewSize: number): void {
    let memberFirst: Member = new Member(this, 0, null, null);
    let memberLast: Member = this.recruitMember(memberFirst, _crewSize);
    memberFirst.right = memberLast;
    memberLast.left = memberFirst;
  }

  private simulate(): void {
    let gameOver: number = 0;
    let cycle: number = 1;
    while (!gameOver) {
      console.group("Cycle", cycle);
      if (cycle == 1)
        this.initializeMemory(this.carrier);
      else {
        this.carrier = this.carrier.passParasite(cycle);
        this.carrier.update(cycle);
      }
      this.chain.push(this.carrier);
      this.log();

      const risks: Probabilities = this.calculateRisks();
      console.log("Risk scores", risks);
      const sensitivity: number = Math.min(1, cycle / 6);
      const proband: Member = this.selectTestCandidate(risks);
      const result: boolean = this.test(proband, sensitivity);
      this.log();

      if (result)
        gameOver = +this.execute(proband, cycle);

      if (!gameOver && this.ammo == 0)
        gameOver = -1

      console.groupEnd();
      cycle++;
    }

    console.log(gameOver == 1 ? "PARASITE ELIMINATED !!" : "STATION LOST");
    console.log("Cycles:", this.crew.length);
    console.log("Crew size:", this.crew.length);
    console.log("Tests used:", this.testsUsed);
    console.log("Ammo left:", this.ammo);
  }

  private test(_proband: Member, _sensitivity: number): boolean {
    const result: boolean = _proband.test(_sensitivity);
    this.testsUsed++;
    let color: string = "color:" + (_proband.infected ? (result ? "orange" : "yellow") : "lightgreen");
    console.log(`%cTested member: ${_proband.id} sensitivity: ${_sensitivity} result: ${result}`, color);
    _proband.updateTest(result, _sensitivity);
    return result;
  }

  private execute(_proband: Member, _cycle: number): boolean {
    const risks: Probabilities = this.calculateRisks();
    const victim: Member = (risks[_proband.right.id] > risks[_proband.left.id]) ?
      _proband.right : _proband.left;

    console.log(`%cEliminating: ${_proband.id} >> ${victim.id}`, "color:red");
    this.remove(victim);
    if (victim.infected)
      this.adjustInfectionCycleOffset(_cycle);
    this.chain = this.chain.filter(_element => _element != victim);

    this.remove(_proband);
    if (_proband.infected)
      this.adjustInfectionCycleOffset(_cycle);
    this.chain = this.chain.filter(_element => _element != _proband);

    this.ammo--;

    if (this.chain.length == 0)
      return true; // Parasite eliminated

    this.carrier = this.chain[this.chain.length - 1];
    return false; // Parasite still active
  }

  public getInfectionCycle(_actualCycle: number): number {
    return _actualCycle - this.infectionCycleOffset;
  }


  private adjustInfectionCycleOffset(_actualCycle: number): void {
    const currentInfectionCycle = this.getInfectionCycle(_actualCycle);
    const targetExpectedInfections = expectedInfectionsByCycle[currentInfectionCycle] - 1;

    const closestCycle = expectedInfectionsByCycle.reduce(
      (closestIndex, expectedInfections, index, values) =>
        Math.abs(expectedInfections - targetExpectedInfections) <
        Math.abs(values[closestIndex] - targetExpectedInfections)
          ? index
          : closestIndex,
      0
    );

    this.infectionCycleOffset = _actualCycle - closestCycle;
  }


  private remove(_member: Member): void {
    _member.remove();
    this.crew.splice(this.crew.indexOf(_member), 1);

    for (const member of this.crew)
      delete member.probInfection[_member.id];
  }

  private calculateRisks(): Probabilities {
    const risks: Probabilities = {};

    for (const candidate of this.crew) {
      let total: number = 0;

      for (const voter of this.crew)
        total += voter.getVote(candidate);

      risks[candidate.id] = total / this.crew.length;
    }

    return risks;
  }


  private selectTestCandidate(_riskScores: Probabilities): Member {
    const selectionScores: Probabilities = {};

    for (const candidate of this.crew) {
      const spatialCoverage: number = this.calculateSpatialCoverage(candidate);
      const testStatusFactor: number = 1 + candidate.iTest;
      const spatialCoverageFactor: number = 1 + spatialCoverage;

      selectionScores[candidate.id] =
        _riskScores[candidate.id] / (testStatusFactor * spatialCoverageFactor);
    }

    console.log("Selection scores", selectionScores);

    const highestScore: Probability = Math.max(...Object.values(selectionScores));
    const candidates: Member[] = this.crew.filter(
      member => selectionScores[member.id] == highestScore
    );

    return candidates[Math.floor(Math.random() * candidates.length)];
  }


  private calculateSpatialCoverage(_candidate: Member): number {
    let coverage: number = 0;
    let neighbor: Member = _candidate.left;
    let distance: number = 1;

    while (neighbor !== _candidate) {
      const shortestDistance: number = Math.min(distance, this.crew.length - distance);
      coverage += Math.pow(0.5, shortestDistance) * neighbor.iTest;

      neighbor = neighbor.left;
      distance++;
    }

    return coverage;
  }


  private log(): void {
    const table: { [member: number]: { [id: number]: number } } = {};
    for (const member of this.crew)
      table[member.id] = { ...member.probInfection };
    console.table(table);
  }


  private recruitMember(_right: Member, _crewSize: number): Member {
    this.crew.push(_right);
    if (_right.id >= _crewSize - 1)
      return _right;

    const member = new Member(this, _right.id + 1, _right, null);
    _right.left = member;
    return this.recruitMember(member, _crewSize);
  }

  private initializeMemory(_patientZero: Member): void {
    _patientZero.catchParasite(1, true);
    _patientZero.setProbs(1, 0);
    _patientZero.update(1);
  }
}