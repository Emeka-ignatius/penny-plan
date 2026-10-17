/** Words a person should never have to read. If one appears, the message is written for engineers, not people. */
export const JARGON = /\b(kobo|uuid|token|api|json|null|undefined|exception|stack|endpoint|payload|request|server error|status|http|cors|jwt|bearer|session expired|401|403|404|405|409|413|500|502|503|undefined)\b/i;
/** Words that make people feel accused or alarmed. */
export const BLAME = /\b(invalid|illegal|forbidden|denied|wrong|your fault|failed|failure|error|bad|unauthorized|unauthorised|violation|rejected)\b/i;
