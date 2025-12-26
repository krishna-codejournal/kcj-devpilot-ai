
from collections import defaultdict

class SessionMemory:
    def __init__(self):
        self.data = defaultdict(list)

    def add(self, session, role, content):
        self.data[session].append({"role": role, "content": content})
