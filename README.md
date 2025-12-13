# repo-stats

Calculates statistics for a `git` repository.

## Brainstorming Features

- Ignores files in `.gitignore`
- Reads config from YAML
- Stats are associated with currently checked out commit
- Stats can be persisted
- Stats between commits can be compared to identify trends

## Brainstorming Useful Stats

- Top 10 largest files by file extension
- Top 10 oldest files. Age determined by date when file was added to `git`
- File count by extension
- Special folders
    - Contains package.json
    - Contains .gitignore
