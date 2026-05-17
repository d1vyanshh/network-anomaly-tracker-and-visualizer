export function detectAnomaliesDP(latencies: number[]): { path: boolean[]; minCost: number } {
  const n = latencies.length;
  if (n === 0) return { path: [], minCost: 0 };
  
  // DP table: dp[i][0] = min cost, ending at Normal
  // DP table: dp[i][1] = min cost, ending at Anomaly
  const dp: number[][] = Array(n).fill(0).map(() => [0, 0]);
  const path: number[][] = Array(n).fill(0).map(() => [0, 0]);

  // Viterbi Transition Matrix Costs
  const costNormalToNormal = 0;
  const costNormalToAnomaly = 250; 
  const costAnomalyToNormal = 50; 
  const costAnomalyToAnomaly = 0;

  const getNormalCost = (val: number) => {
    if (val < 60) return 0;
    return Math.pow(val - 60, 2) / 10;
  };
  
  const getAnomalyCost = (val: number) => {
    if (val > 80) return 0;
    return 100 + Math.pow(80 - val, 2); 
  };

  dp[0][0] = getNormalCost(latencies[0]);
  dp[0][1] = getAnomalyCost(latencies[0]);

  // O(N) Forward evaluation (Overlapping Subproblems)
  for (let i = 1; i < n; i++) {
    const val = latencies[i];
    
    const n2n = dp[i-1][0] + costNormalToNormal;
    const a2n = dp[i-1][1] + costAnomalyToNormal;
    if (n2n <= a2n) {
      dp[i][0] = n2n + getNormalCost(val);
      path[i][0] = 0;
    } else {
      dp[i][0] = a2n + getNormalCost(val);
      path[i][0] = 1;
    }

    const n2a = dp[i-1][0] + costNormalToAnomaly;
    const a2a = dp[i-1][1] + costAnomalyToAnomaly;
    if (n2a <= a2a) {
      dp[i][1] = n2a + getAnomalyCost(val);
      path[i][1] = 0;
    } else {
      dp[i][1] = a2a + getAnomalyCost(val);
      path[i][1] = 1;
    }
  }

  // O(N) Backtrack reconstructing exact optimal sequence
  const isAnomaly = Array(n).fill(false);
  let currentState = dp[n-1][0] < dp[n-1][1] ? 0 : 1;
  const minCost = dp[n-1][currentState];
  isAnomaly[n-1] = currentState === 1;

  for (let i = n - 1; i > 0; i--) {
    currentState = path[i][currentState];
    isAnomaly[i-1] = currentState === 1;
  }

  return { path: isAnomaly, minCost };
}
