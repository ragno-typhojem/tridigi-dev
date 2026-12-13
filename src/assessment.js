// Provisional item pool mapped to Integrated Design Document §3.9.
const assessmentBank={
 A1:['Inflation falls from 12% to 8%. What happened to the price level?',['It fell 4%.','It continued to rise, more slowly.','It stayed constant.'],1,'Positive inflation still means rising prices.'],
 A2:['Real GDP moves from 100 to 101. What is quarterly growth?',['1%','4%','0.1%'],0,'Divide the change by the initial level.'],
 A3:['The policy rate is 11% and expected inflation is 8%. What is the approximate real rate?',['19%','−3%','3%'],2,'Subtract expected inflation from the nominal rate.'],
 A4:['Actual output is 105 and potential output is 100. What is the output gap?',['Positive','Negative','Zero'],0,'Actual output is above potential.'],
 A5:['An imported energy shock raises prices and lowers output. Which curve shifted first?',['Aggregate demand shifted right.','Short-run aggregate supply shifted left.','Both curves stayed fixed.'],1,'Higher production costs reduce short-run supply.'],
 A6:['Output stagnates while prices climb after a sustained energy shock. What is the main diagnosis?',['Demand-led recovery','Deflation','Supply-driven stagflation'],2,'Stagflation combines weak activity and rising prices.'],
 B1:['What is the usual first link after a policy-rate hike?',['Borrowing becomes more expensive.','Market prices fall immediately.','Public investment automatically rises.'],0,'The funding channel operates before most price effects.'],
 B2:['A rate hike made in Q1 still reduces demand in Q3. Why?',['The bank must have moved the rate again.','Past moves pass through with a lag.','Demand is set directly by the policy rate.'],1,'Policy changes enter a lag queue.'],
 B5:['The bank rules out a cut and then cuts with no new evidence. What is most at risk?',['Foreign reserves always fall to zero.','Potential output jumps.','The statement loses credibility.'],2,'Inconsistent action makes promises less effective.'],
 C1:['What is the usual effect of raising spending without raising taxes?',['Demand rises and the deficit tends to widen.','Demand falls and the deficit narrows.','The deficit cannot change.'],0,'Spending adds to demand and increases expenditures.'],
 C2:['Revenue is 28% of GDP, non-interest spending 29%, and interest 3%. What is the overall deficit?',['1% of GDP','4% of GDP','3% of GDP'],1,'The primary deficit is 1 point and interest adds 3 points.'],
 C3:['Why can an equal-size spending increase move demand more than an income-tax cut?',['A tax cut has no effect in any model.','The spending always causes deflation.','Households save part of the tax cut.'],2,'Government purchases enter demand directly.'],
 C5:['Which fiscal tool targets the immediate energy-cost channel?',['A targeted energy subsidy','A broad demand stimulus','An untargeted tax increase'],0,'A targeted subsidy reduces the measured cost pressure but has a budget cost.'],
 C6:['Why might the central bank raise rates after fiscal stimulus?',['It sets fiscal spending directly.','It responds to inflation and additional demand.','It must match every tax change point for point.'],1,'Monetary offset reduces the stimulus through tighter funding.'],
 D3:['Foreign interest rates rise while domestic rates stay fixed. What is the immediate risk?',['Foreign investors must buy more marks.','Imports become cheaper by definition.','Capital outflows and depreciation.'],2,'A weaker relative return can reduce demand for the mark.'],
 D2:['How can a weaker mark affect domestic prices?',['Imported goods become more expensive in marks.','It always reduces headline inflation.','It eliminates the energy-price channel.'],0,'Depreciation can pass through to domestic prices.'],
 D4:['What is the main cost of selling foreign currency to support the mark?',['It directly raises income tax.','It uses part of the reserve buffer.','It raises potential output by law.'],1,'Intervention trades foreign reserves for currency support.'],
 E1:['Why combine a rate response with targeted budget support?',['Both tools have identical effects.','Combining tools removes every risk.','They can address different channels while creating different trade-offs.'],2,'A policy mix balances inflation, reserves, employment and budget costs.']
};
const assessmentBlueprint={1:['A1','A2','A3','A4','A5','B1','B2','B5'],3:['A5','A6','C1','C2','C3','C5','C6'],4:['A6','C1','D2','D3','D4','E1']};
function assessmentQuestions(r){return r.itemIds.map(id=>[...assessmentBank[id],id]);}
