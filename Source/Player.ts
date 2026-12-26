class Player {
  public right: Player;
  public left: Player;

  public id: number;
  public infected: boolean = false;
  public infectious: boolean = false;

  public infectionProbability: Map<number, number> = new Map<number, number>();
  public sourceProbability: Map<number, number> = new Map<number, number>();

  constructor(_id: number, _right: Player | null, _left: Player | null) {
    this.id = _id;
    this.right = _right!;
    this.left = _left!;
  }
}
