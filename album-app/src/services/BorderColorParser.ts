export class BorderColorParser {
  private schedule: Map<number, string>;

  constructor(configString: string) {
    this.schedule = new Map();
    this.parse(configString);
  }

  private parse(configString: string): void {
    if (!configString || configString.trim() === '') {
      this.schedule.set(0, '#ffffff');
      return;
    }

    const lines = configString.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === '') continue;
      const match = trimmed.match(/^(\d{1,2}):(#[\da-fA-F]{6})$/);
      if (!match) continue;
      const hour = parseInt(match[1], 10);
      if (hour >= 0 && hour <= 23) {
        this.schedule.set(hour, match[2]);
      }
    }

    if (this.schedule.size === 0) {
      this.schedule.set(0, '#ffffff');
    }
  }

  getColorForHour(hour: number): string {
    const sortedHours = Array.from(this.schedule.keys()).sort((a, b) => a - b);
    let selectedHour = sortedHours[0] ?? 0;
    for (const h of sortedHours) {
      if (h <= hour) {
        selectedHour = h;
      } else {
        break;
      }
    }
    if (selectedHour > hour) {
      selectedHour = sortedHours[sortedHours.length - 1] ?? 0;
    }
    return this.schedule.get(selectedHour) ?? '#ffffff';
  }
}
