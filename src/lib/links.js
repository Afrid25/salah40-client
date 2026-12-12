/** The value at a dotted path, or undefined when any step is missing. */
const at = (item, path) => path.split(".").reduce((value, key) => value?.[key], item);

/**
 * Leaves out entries whose required links are missing. A linked record that is gone arrives as null,
 * and such an entry can be neither shown nor acted on. The API leaves them out too; this keeps a
 * screen safe if one ever slips through.
 */
export const withLinks = (list, ...paths) => (list ?? []).filter((item) => paths.every((path) => at(item, path) != null));
