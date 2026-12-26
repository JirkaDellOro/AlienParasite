class Player {
    public right: Player;
    public left: Player;

    public id: number

    constructor(_id: number, _right: Player | null, _left: Player | null) {
        this.id = _id;
        this.right = _right!;
        this.left = _left!;
    }
}
