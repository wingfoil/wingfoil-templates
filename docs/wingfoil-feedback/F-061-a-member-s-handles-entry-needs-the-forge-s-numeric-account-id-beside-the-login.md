---
id: F-061
title: "A member's handles entry needs the forge's numeric account id beside the login"
kind: request
status: open
wingfoil_version: 0.3.2
answered_by: []
---

New note (plan-125). It adds to F-058 item 4, which asks for a `handles` field on a `team.members`
entry of `dna.yaml` holding the login alone (`handles: { github: <login> }`). From the design of a
pack whose listener acts on a member's comment on a pull request (spec-005 §5).

## Observed

A forge's login names an account only for as long as the account keeps it. On GitHub an account can
be renamed, and its former login can then be taken by another account. A project that recognises its
members by login alone would then take the new holder of an old login for the member. GitHub's
numeric account id does not change with the login, and its API and its events give both.

WingFoil 0.3.2 (`6de2e13c`) does not read a `handles` field; with one on a member of `dna.yaml`:

```
$ wingfoil dna show                                                                    # exit 0
warning: .wingfoil/dna.yaml: unknown field(s) ignored: team.members[0].handles
[…]
```

So the pack's design keeps the mapping in a file of its own: for each member the numeric id, the
login and the `team.members` email. The id decides who a member is; a login that no longer matches
it is reported, not trusted.

## Expected

- When a release reads `handles`, an entry can hold the account's id beside its login, for example
  `handles: { github: { login: octocat, id: 583231 } }`; the shape is WingFoil's to choose.
- The id is documented as what identifies the account, and the login as what a reader sees.
- An id given to two members, for the same forge, is refused.
