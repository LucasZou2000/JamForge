import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class PreviewServer(ThreadingHTTPServer):
    # Module requests fan out during the first browser load.
    request_queue_size = 64


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Serve the tide station on loopback.")
    parser.add_argument("--port", type=int, default=8427)
    args = parser.parse_args()
    handler = partial(SimpleHTTPRequestHandler, directory=Path(__file__).resolve().parent)
    with PreviewServer(("127.0.0.1", args.port), handler) as server:
        print(f"Tide station preview at http://127.0.0.1:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
