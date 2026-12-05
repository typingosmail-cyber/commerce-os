# Project implementation notes

- Keep the buyer remediation workflow in frontend mock data and localStorage; accepted evidence clears only its linked signal in the derived risk assessment, leaving the original risk inputs intact. This preserves the prototype's no-backend constraint and makes the audit/evaluation path reproducible.