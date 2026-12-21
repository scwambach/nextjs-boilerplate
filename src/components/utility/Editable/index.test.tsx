import { render, screen } from "@testing-library/react";
import { EditContext } from "./context";
import {
  EditableHtml,
  EditableMark,
  EditableScope,
  EditableText,
} from "./index";

const tools = {
  renderText: (path: string, value: string) => `[${path}=${value}]`,
  renderHtml: (path: string, html: string) => `[${path}=${html}]`,
};

const page = (
  <EditableScope field="pages.0" aliases={{ locked: null }}>
    <p data-testid="text">
      <EditableText field="title">Hello</EditableText>
    </p>
    <div data-testid="html">
      <EditableHtml field="body" html="<b>Hi</b>" />
    </div>
    <div data-testid="mark">
      <EditableMark field="image">Photo</EditableMark>
    </div>
    <EditableScope field="locked">
      <p data-testid="locked">
        <EditableText field="label">Stay</EditableText>
      </p>
    </EditableScope>
  </EditableScope>
);

describe("Editable", () => {
  it("adds nothing to the page for visitors", () => {
    render(page);
    expect(screen.getByTestId("text").innerHTML).toBe("Hello");
    expect(screen.getByTestId("mark").innerHTML).toBe("Photo");
    expect(screen.getByTestId("html")).toHaveTextContent("Hi");
  });

  it("marks where everything is saved in Edit mode", () => {
    render(<EditContext value={tools}>{page}</EditContext>);
    expect(screen.getByTestId("text")).toHaveTextContent(
      "[pages.0.title=Hello]",
    );
    expect(screen.getByTestId("html")).toHaveTextContent("[pages.0.body=");
    expect(screen.getByText("Photo")).toHaveAttribute(
      "data-edit-path",
      "pages.0.image",
    );
    expect(screen.getByTestId("locked").innerHTML).toBe("Stay");
  });

  it("leaves elements that aren't plain words alone", () => {
    render(
      <EditContext value={tools}>
        <EditableText field="title">
          <b>Element</b>
        </EditableText>
      </EditContext>,
    );
    expect(screen.getByText("Element").tagName).toBe("B");
  });
});
