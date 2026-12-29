export default {
    name: "probe",
    started() {
        (globalThis as typeof globalThis & { runnerStarts?: number }).runnerStarts =
            ((globalThis as typeof globalThis & { runnerStarts?: number }).runnerStarts ?? 0) + 1;
    },
};
