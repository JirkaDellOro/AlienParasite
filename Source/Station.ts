interface ChainSearch {
    candidate: Member;
    direction: DIRECTION;
}

class Station {
  private chain: Member[] = [];
  private carrier: Member;
  private ammo: number;
  private testsUsed: number = 0;
  private chainSearch: ChainSearch | null = null;

  public crew: Member[] = [];
  public offsetEstimateCycle: number = 0;


  public constructor(_crewSize: number, _maxAmmo: number) {
    this.ammo = _maxAmmo;
    this.createCrew(_crewSize);

    this.carrier = this.crew[Math.floor(Math.random() * this.crew.length)];

    console.warn(`Station simulation starts with members = ${_crewSize} ammo = ${this.ammo}`);
  }

  public simulate(_collapsed: boolean = false): {} {
    let gameOver: number = 0;
    let cycle: number = 1;
    while (!gameOver) {
      (_collapsed ? console.groupCollapsed : console.group)("Cycle", cycle);
      if (cycle == 1)
        this.initializeMemory(this.carrier);
      else {
        this.carrier = this.carrier.passParasite(cycle);
        this.carrier.update(cycle);
      }
      this.chain.push(this.carrier);
      this.log();

      // The chain strategy needs a candidate and two distinct neighbors in its direction.
      if (this.chainSearch && (!this.crew.includes(this.chainSearch.candidate) || this.crew.length < 4))
        this.chainSearch = null;

      const risks: Probabilities = this.calculateRisks();
      console.log("Risk scores", risks);
      const sensitivity: number = Math.min(1, cycle / 6);
      const proband: Member = this.chainSearch ?
        this.chainSearch.candidate : this.selectTestCandidate(risks);
      const result: boolean = this.test(proband, sensitivity);
      this.log();

      if (this.chainSearch)
        gameOver = +this.executeChainSearch(proband, result, cycle);
      else if (result)
        gameOver = +this.execute(proband, cycle);

      if (!gameOver && this.ammo == 0)
        gameOver = -1;

      console.groupEnd();
      cycle++;
    }

    let result = {
      "Result": gameOver, "Cycles": cycle - 1, "Crew size": this.crew.length,
      "Tests used": this.testsUsed, "Ammo left": this.ammo
    };
    console.log((gameOver == 1 ? "PARASITE ELIMINATED !!" : "STATION LOST"), result);

    return result;
  }

  private createCrew(_crewSize: number): void {
    let memberFirst: Member = new Member(this, 0, null, null);
    let memberLast: Member = this.recruitMember(memberFirst, _crewSize);
    memberFirst.right = memberLast;
    memberLast.left = memberFirst;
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

    // The burned neighbor's public infection status determines whether the chain direction is known.
    const direction: DIRECTION = victim == _proband.get(DIRECTION.LEFT) ?
      DIRECTION.RIGHT : DIRECTION.LEFT;
    const candidate: Member = _proband.get(direction);
    const startChainSearch: boolean = !victim.infected && this.crew.length >= 4;

    console.log(`%cEliminating: ${_proband.id} >> ${victim.id}`, "color:red");
    this.remove(victim, _cycle);
    this.remove(_proband, _cycle);

    this.ammo--;

    if (this.chain.length == 0) {
      this.chainSearch = null;
      return true; // Parasite eliminated
    }

    this.carrier = this.chain[this.chain.length - 1];

    this.chainSearch = startChainSearch ?
      { candidate: candidate, direction: direction } : null;

    return false; // Parasite still active
  }

  private executeChainSearch(_proband: Member, _positive: boolean, _cycle: number): boolean {
    if (!this.chainSearch)
      return false;

    const direction: DIRECTION = this.chainSearch.direction;
    const first: Member = _proband.get(direction);
    const victims: Member[] = _positive ?
      [_proband, first] :
      [first, first.get(direction)];

    // After a positive test, move the candidate to the opposite side and reverse the direction.
    const nextSearch: ChainSearch = _positive ? {
      candidate: _proband.get(-direction as DIRECTION),
      direction: -direction as DIRECTION
    } : {
      candidate: _proband,
      direction: direction
    };

    console.log(
      `%cChain search (${_positive ? "positive" : "negative"}): eliminating ${victims[0].id} and ${victims[1].id}`,
      "color:red"
    );

    for (const victim of victims)
      this.remove(victim, _cycle);

    this.ammo--;

    if (this.chain.length == 0) {
      this.chainSearch = null;
      return true; // Parasite eliminated
    }

    this.carrier = this.chain[this.chain.length - 1];
    this.chainSearch = this.crew.includes(nextSearch.candidate) && this.crew.length >= 4 ?
      nextSearch : null;

    return false; // Parasite still active
  }

  private adjustInfectionCycleOffset(_cycle: number): void {
    const estimateCycle = _cycle - this.offsetEstimateCycle;
    const find = expectedInfectionsByCycle[estimateCycle] - 1;

    const closestCycle = expectedInfectionsByCycle.reduce(
      (_iClosest, _expectation, _iCurrent, _expectations) =>
        Math.abs(_expectation - find) < Math.abs(_expectations[_iClosest] - find) ? _iCurrent : _iClosest, 0
    );

    this.offsetEstimateCycle = _cycle - closestCycle;
  }


  private remove(_member: Member, _cycle: number): void {
    _member.remove();
    this.crew.splice(this.crew.indexOf(_member), 1);

    for (const member of this.crew)
      delete member.probInfection[_member.id];

    if (_member.infected)
      this.adjustInfectionCycleOffset(_cycle);

    this.chain = this.chain.filter(_element => _element != _member);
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
    _patientZero.update(1);
    _patientZero.setProbs(1, 0);
  }
}
