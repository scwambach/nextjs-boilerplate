import Form, { type FormProps } from "@/components/blocks/Form";
import FormField from "@/components/modules/FormField";
import Grid from "@/components/utility/Grid";

export type ContactFormProps = Omit<FormProps, "children">;

export default function ContactForm(props: ContactFormProps) {
  return (
    <Form {...props}>
      <Grid columns={2}>
        <FormField label="Name" name="name" required />
        <FormField label="Email" name="email" type="email" required />
      </Grid>
      <FormField
        label="What can we help with?"
        name="topic"
        type="select"
        choices={[
          { label: "A new project", value: "project" },
          { label: "Support", value: "support" },
          { label: "Something else", value: "other" },
        ]}
      />
      <FormField
        label="How should we reply?"
        name="reply"
        type="radio"
        defaultValue="email"
        choices={[
          { label: "Email", value: "email" },
          { label: "Phone", value: "phone" },
        ]}
      />
      <FormField label="Message" name="message" type="textarea" required />
    </Form>
  );
}
