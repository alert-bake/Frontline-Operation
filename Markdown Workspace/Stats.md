# Tower Stats

# Enemy Stats

## Armor

Armor reduces incoming damage by its value, with a minimum of 1 damage dealt.

Formula:

```text
Final Damage = max(1, Incoming Damage - Armor)
```

Examples:

| Armor | Incoming Damage | Final Damage |
|---:|---:|---:|
| 5 | 10 | 5 |
| 5 | 5 | 1 |
