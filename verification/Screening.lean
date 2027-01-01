prelude
import Init.Prelude

-- Abstract model of the status gate, independent of legislation and implementation.
inductive Finding where
 | required | limited | review | unknown

noncomputable def screen (blocked : Bool) (answer : Option Finding) : Finding :=
  Bool.rec (Option.rec Finding.unknown (fun f => f) answer) Finding.unknown blocked

theorem withheld (answer : Option Finding) :
  Eq (screen true answer) Finding.unknown := Eq.refl _

theorem unanswered (b : Bool) : Eq (screen b none) Finding.unknown :=
  Bool.rec (motive := fun x => Eq (screen x none) Finding.unknown) (Eq.refl _) (Eq.refl _) b

theorem preserves (f : Finding) : Eq (screen false (some f)) f := Eq.refl _

def reviseFirst (v : Finding) (a : Prod Finding Finding) := Prod.mk v a.snd

theorem independent (v : Finding) (a : Prod Finding Finding) :
  Eq (reviseFirst v a).snd a.snd := Eq.refl _

-- Confirmed hypotheses may show a date. Unresolved ones must return none.
noncomputable def estimate (blocked confirmed : Bool) (d : Nat) : Option Nat :=
  Bool.rec (Bool.rec none (some d) confirmed) none blocked

theorem blockedDate (c : Bool) (d : Nat) : Eq (estimate true c d) none := Eq.refl _

theorem missingConfirmation (b : Bool) (d : Nat) : Eq (estimate b false d) none :=
  Bool.rec (motive := fun x => Eq (estimate x false d) none) (Eq.refl _) (Eq.refl _) b

theorem confirmedDate (d : Nat) : Eq (estimate false true d) (some d) := Eq.refl _
