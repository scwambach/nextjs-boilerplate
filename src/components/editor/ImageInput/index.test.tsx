import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ImageInput from "./index";

const image = { src: "/images/a.jpg", alt: "A", width: 400, height: 200 };

const open = (value = image) => {
  const onChange = jest.fn();
  render(
    <ImageInput
      label="Picture"
      value={value}
      uploads={[]}
      onUpload={jest.fn()}
      onChange={onChange}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Crop and hotspot" }));
  const photo = document.querySelector(
    ".picture-editor-photo",
  ) as HTMLImageElement;
  Object.defineProperties(photo, {
    naturalWidth: { value: 400 },
    naturalHeight: { value: 200 },
  });
  fireEvent.load(photo);
  return onChange;
};

describe("ImageInput", () => {
  it("sets the hotspot with the arrow keys", async () => {
    const onChange = open();
    fireEvent.keyDown(
      screen.getByRole("button", { name: "Move the hotspot" }),
      {
        key: "ArrowRight",
        shiftKey: true,
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith({
        ...image,
        hotspot: { x: 0.6, y: 0.5, width: 0.4, height: 0.4 },
      }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("changes nothing when cancelled", () => {
    const onChange = open();
    fireEvent.keyDown(
      screen.getByRole("button", { name: "Crop the left side" }),
      { key: "ArrowRight" },
    );
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onChange).not.toHaveBeenCalled();
  });
});
