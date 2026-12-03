<script>
import FormField from '@wexample/symfony-design-system/components/_abstract/form-field/form-field.vue';
import { assistanceWriteLines } from '@wexample/js-api/Helper/Assistance';
import { createCodeEditor } from '../../js/Helper/CodeEditorHelper';
import { agentCodeReplaced, agentCodeSize } from '../../js/Helper/AgentCodeHelper';

// The twin of code-input.html.twig: the same editor, holding a model instead of
// a textarea. The editor itself is kept off the reactive state — vue watching
// it would watch every keystroke of an object that already tells when it
// changes. To an agent (`code-input.ai.yml`), as the twig field: its size
// rather than its text, written a line at a time, edited a passage at a time.
export default {
  extends: FormField,

  template: '#vue-template-wexample-symfony-coding-bundle-components-code-input-code-input',

  emits: ['update:modelValue'],

  props: {
    modelValue: {
      type: String,
      default: ''
    },
    // A grammar name: json, yaml, python, markdown, html, css, js, ts, php,
    // twig. Anything else is plain text.
    language: {
      type: String,
      default: null
    },
    placeholder: {
      type: String,
      default: ''
    },
    readOnly: {
      type: Boolean,
      default: false
    },
    wrap: {
      type: Boolean,
      default: true
    },
    // What a caller adds to the editor of its own — an autocompletion, a
    // linter (CodeMirror's extensions; `extensions` is the field's, the
    // design system's).
    editorExtensions: {
      type: Array,
      default: () => []
    }
  },

  async mounted() {
    this.editor = await createCodeEditor(this.$refs.editor, {
      value: this.modelValue ?? '',
      language: this.language,
      readOnly: this.readOnly || this.disabled,
      placeholder: this.placeholder || null,
      label: this.label ? this.resolveLabel(this.label) : null,
      wrap: this.wrap,
      extensions: this.editorExtensions,
      onChange: (value) => this.$emit('update:modelValue', value)
    });
  },

  beforeUnmount() {
    this.editor?.destroy();
    this.editor = null;
  },

  methods: {
    async writeValueAssisted(value, options) {
      await assistanceWriteLines((written) => this.$emit('update:modelValue', written), String(value ?? ''), options);
      await this.$nextTick();
    },

    agentValueState() {
      return { ...agentCodeSize(String(this.modelValue ?? '')), ...(this.$el instanceof Element && this.$el.closest('form') ? { saved: false } : {}) };
    },

    getAgentState() {
      const { value, ...state } = FormField.methods.getAgentState.call(this);

      return { ...state, ...agentCodeSize(String(value ?? '')) };
    },

    getAgentActions() {
      return {
        ...FormField.methods.getAgentActions.call(this),
        replace: async ({ find, with: replacement }) => {
          await this.setValueAssisted(agentCodeReplaced(String(this.modelValue ?? ''), find, replacement), { delayMs: 0 });

          return this.agentValueState();
        }
      };
    }
  },

  watch: {
    modelValue(value) {
      this.editor?.setValue(value ?? '');
    },

    language(value) {
      this.editor?.setLanguage(value);
    }
  }
};
</script>
