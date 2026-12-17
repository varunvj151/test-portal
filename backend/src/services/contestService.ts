import { query } from '../database/connection';
import { evaluateCode } from './judgeService';

/**
 * Evaluate all answers for an attempt and calculate total score.
 * Called on final submission or auto-submit.
 */
export async function evaluateAttempt(attemptId: string): Promise<number> {
  // Fetch attempt and all answers + question metadata in parallel
  const [{ rows: attemptRows }, { rows: answers }] = await Promise.all([
    query('SELECT id, language FROM attempts WHERE id = $1', [attemptId]),
    query(
      `SELECT a.id, a.question_id, a.code, a.status, q.starter_code, q.points as q_points
       FROM answers a
       JOIN questions q ON a.question_id = q.id
       WHERE a.attempt_id = $1
       ORDER BY q.question_number`,
      [attemptId]
    ),
  ]);

  if (attemptRows.length === 0) throw new Error('Attempt not found');
  const language = attemptRows[0].language;

  const unansweredIds: string[] = [];
  const toEvaluate: any[] = [];

  for (const answer of answers) {
    const isUnmodified = (answer.code || '').trim() === (answer.starter_code || '').trim();
    const isChecked = answer.status === 'CHECKED';

    if (!answer.code || answer.code.trim() === '' || answer.status === 'NOT_VISITED' || (isUnmodified && !isChecked)) {
      unansweredIds.push(answer.id);
    } else {
      toEvaluate.push(answer);
    }
  }

  // Batch-update all unanswered questions in one DB round-trip
  const unansweredPromise = unansweredIds.length > 0
    ? query(
        `UPDATE answers
         SET status = 'SUBMITTED', points_earned = 0,
             evaluation_result = '{"status":"UNANSWERED","passedTests":0,"totalTests":0}'::jsonb,
             updated_at = NOW()
         WHERE id = ANY($1::uuid[])`,
        [unansweredIds]
      )
    : Promise.resolve();

  // Fetch all test cases for all answered questions in one DB round-trip
  const testCasesByQuestion = new Map<string, any[]>();
  if (toEvaluate.length > 0) {
    const qIds = toEvaluate.map(a => a.question_id);
    const { rows: allTestCases } = await query(
      'SELECT question_id, input_data, expected_output, is_hidden FROM test_cases WHERE question_id = ANY($1::uuid[])',
      [qIds]
    );
    for (const tc of allTestCases) {
      const list = testCasesByQuestion.get(tc.question_id) || [];
      list.push(tc);
      testCasesByQuestion.set(tc.question_id, list);
    }
  }

  // Evaluate answered questions with bounded concurrency (up to 4 at once)
  let totalScore = 0;
  const CONCURRENCY = 4;
  for (let i = 0; i < toEvaluate.length; i += CONCURRENCY) {
    const batch = toEvaluate.slice(i, i + CONCURRENCY);
    const batchScores = await Promise.all(
      batch.map(async (answer) => {
        const testCases = testCasesByQuestion.get(answer.question_id) || [];
        const maxPoints = answer.q_points || 10;
        let pointsEarned = 0;
        let evalResult: any = {};

        try {
          const result = await evaluateCode(language, answer.code, testCases);
          evalResult = {
            status: result.status,
            passedTests: result.passedTests,
            totalTests: result.totalTests,
            compilationError: result.compilationError,
          };

          if (result.status === 'ACCEPTED') {
            pointsEarned = maxPoints;
          } else if (result.passedTests > 0) {
            pointsEarned = Math.floor((result.passedTests / result.totalTests) * maxPoints);
          }
        } catch (err) {
          console.error(`Evaluation failed for answer ${answer.id}:`, err);
          evalResult = { status: 'FAILED', error: 'Evaluation error' };
        }

        await Promise.all([
          query(
            `UPDATE answers
             SET status = 'SUBMITTED', points_earned = $1, evaluation_result = $2,
                 last_checked_at = NOW(), updated_at = NOW()
             WHERE id = $3`,
            [pointsEarned, JSON.stringify(evalResult), answer.id]
          ),
          query(
            `INSERT INTO evaluation_runs
             (attempt_id, question_id, submitted_code, language, status, score, completed_at)
             VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
            [attemptId, answer.question_id, answer.code, language,
             evalResult.status || 'FAILED', pointsEarned]
          ),
        ]);

        return pointsEarned;
      })
    );
    totalScore += batchScores.reduce((s, p) => s + p, 0);
  }

  await unansweredPromise;
  return totalScore;
}

/**
 * Check if attempt has expired server-side.
 */
export function isAttemptExpired(attempt: any): boolean {
  if (!attempt.expires_at) return false;
  return new Date() > new Date(attempt.expires_at);
}

/**
 * Auto-submit an expired or violated attempt.
 */
export async function autoSubmitAttempt(
  attemptId: string,
  reason: 'TIME_EXPIRED' | 'VIOLATION_LIMIT'
): Promise<void> {
  // Mark as auto-submitted first to prevent race conditions
  await query(
    `UPDATE attempts
     SET status = 'AUTO_SUBMITTED', submitted_at = NOW(), auto_submit_reason = $1, updated_at = NOW()
     WHERE id = $2 AND status = 'IN_PROGRESS'`,
    [reason, attemptId]
  );

  const score = await evaluateAttempt(attemptId);

  await query(
    `UPDATE attempts SET score = $1, updated_at = NOW() WHERE id = $2`,
    [score, attemptId]
  );

  console.log(`Auto-submitted attempt ${attemptId} (reason: ${reason}) — score: ${score}`);
}
