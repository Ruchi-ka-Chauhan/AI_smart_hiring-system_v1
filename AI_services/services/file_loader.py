import os
from pypdf import PdfReader



def load_file(file_path: str) -> str:
    """
    Load text from .txt or .pdf files.
    """

    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")
    if file_path.endswith(".txt"):
        with open(file_path, "r", encoding="utf-8") as file:
            return file.read()

    elif file_path.endswith(".pdf"):
        reader = PdfReader(file_path)

        text = ""

        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"

        return text

    else:
        raise ValueError(
            "Unsupported file format. Please provide a .txt or .pdf file."
        )
