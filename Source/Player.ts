class Player {
  public right: Player;
  public left: Player;

  public id: number;
  public infected: boolean = false;
  public source: boolean = false;
  public infectedBy: Player | null = null;

  public probInfection: { [id: number]: Probability } = {};
  public probSource: { [id: number]: Probability } = {};

  constructor(_id: number, _right: Player | null, _left: Player | null) {
    this.id = _id;
    this.right = _right!;
    this.left = _left!;
  }
}
