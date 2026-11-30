from PIL import Image
import os

files = [
    r"c:\KHALID\ML\AssignmentPaper\Testing\mobile_app\assets\icon.png",
    r"c:\KHALID\ML\AssignmentPaper\Testing\mobile_app\assets\splash.png",
    r"c:\KHALID\ML\AssignmentPaper\Testing\mobile_app\assets\adaptive-icon.png"
]

for f in files:
    try:
        if os.path.exists(f):
            print(f"Opening {f}...")
            img = Image.open(f)
            print(f"Saving {f} as PNG...")
            img.save(f, format="PNG")
            print("Done.")
        else:
            print(f"File not found: {f}")
    except Exception as e:
        print(f"FAILED: {e}")
