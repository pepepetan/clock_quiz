Original prompt: ・いまの仕様だとQuizの回答に１時が入力できません （１１時の入力を強制される）ので修正してください
・数字を入力するとこたえるを押す前に正解または不正解が判定されてしまうので、こたえるをおしたら判定されるように変更してください

- Updated input parsing so 3-digit HMM answers such as 100 are treated as 1:00 and can be submitted.
- Removed auto-submit behavior so answers are only judged after pressing the answer button.
- Need browser verification for keypad/display behavior after the code changes.
