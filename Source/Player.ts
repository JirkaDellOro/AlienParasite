class Player {
    public previous: Player | null = null;
    public next: Player | null = null;

    constructor(public readonly id: number) {}
}
