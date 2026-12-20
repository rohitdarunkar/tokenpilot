# Metrics

## North Star: qualified reports per week
A **qualified report** is a completed analysis showing more than $1,000 a month in savings, where the visitor then saves it, shares it or asks for a call. A lead-generation tool used a few times a year cannot be judged on daily activity. This counts the exact event that turns into revenue, and it falls if the audience, the product or the trust is wrong.

## Three input metrics that drive it
1. **Analysis completion rate:** visitors who reach the results page divided by visitors who reach the analyzer. It measures friction in the form and the plain-English intake. Target 35%.
2. **High-savings share:** completed analyses showing over $1,000 a month divided by all completed analyses. It measures whether we attract the right people. Target 15%.
3. **Report action rate:** qualified-size reports that are saved, shared or call-requested divided by all such reports. It measures whether the result is believable and the next step is clear. Target 25%.

A fourth number to watch because it is the growth loop: **views of shared reports that lead to a new analysis**.

## What to instrument first
Four events, counted on the server so ad blockers cannot hide them: `analysis_started`, `analysis_completed` (with the verdict and savings band, never the workload), `report_shared_or_saved` (with intent), and `shared_report_viewed`. Add the `intake_failed` reason as a fifth, because every failure of the AI box tells us whether the fallback is carrying too much weight. No analytics script is needed for any of this, which also keeps Lighthouse scores high.

## What would make us change direction
- Under **20% completion** after 500 visitors: stop promoting and fix the form first.
- Under **10% of high-savings reports acted on** after 300 such reports: the result is not convincing, so rework the recommendations and the evidence before sending more traffic.
- Under **5% of completed analyses showing over $1,000 a month** after 1,000 analyses: the audience is too small. Change the channels toward teams with larger bills, or reposition the tool as a price-change alert service.
- **Zero booked calls from 30 high-savings reports:** the call-to-action is wrong, not the traffic.
