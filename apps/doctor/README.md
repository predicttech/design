# Predict Doctor

Run `pnpm --filter doctor dev` from the monorepo and open [Clinic today](http://localhost:3003/clinic). The clinic is the default entry point. The navigation menu also opens clinic sign-in, the patient app, front desk, patient display and the connected visit.

## Trying the workflows

- Start at **Clinic today**, choose **Book**, select a day and time and save. Returning to the clinic shows the selected slot.
- Go to **Patients**, search for a patient, open the chart and explore **Plan**, **Data**, **Messages** and report review. **Add new** creates a fictional invitation.
- Open **Body map** and select an area, domain and protocol. **Band setup** requires the three safety acknowledgements, placement on both sides and a response check. In the recording, finish the set and select **Block complete** to enter measurements.
- In **Reports**, open an assessment and choose **Review and sign**. Check the results, decide on the finding, include a reason for deferral or rejection and verify the demo identity.
- For **Prescriptions**, record delivery permission for the selected channel, review the order and verify identity. Changing channels clears permission.
- In a **Treatment draft**, review outstanding issues and verify identity before approval.

## Data and scope

Use fictional data only. This front-end demo uses per-tab session storage with an in-memory fallback. Choose **Reset demo and sign out** to clear the tab. There is no real authentication, medical record system, AI service, hardware connection, digital signature, messaging delivery or multi-user synchronisation. Demo sign-in, permissions and checks illustrate the flow. Some secondary choices only update a selection or show a confirmation. Alternate scenarios are available under **Other outcomes**.

## Structure

The [Figma product map](https://www.figma.com/design/cjDUEBL2aS5AuO79htwyRE/?node-id=261-41) supplies the copy, example data, illustrations and transitions. Related steps share a feature URL. For example, `/reports?step=review-and-sign` stays in the reports workflow on every viewport. The top bar uses application navigation in place of the design file’s map and device controls.

- `src/flows` contains server-loaded feature definitions. Each file groups the entry state, steps, controls and destinations. The route passes only the current step to the client.
- `src/lib/workflow.ts` applies assignments and conditions in order. `src/lib/records.ts` scopes editable chart data by selected patient.
- `src/components` composes shared workspace UI components and tokens with the responsive layout, clinical controls, forms and browser session.

Use `pnpm --filter doctor typecheck`, `pnpm --filter doctor lint`, `pnpm --filter doctor test` and `pnpm --filter doctor build` for checks. The tests run with Node's built-in TypeScript stripping on Node 22.6+.
