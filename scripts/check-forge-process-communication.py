"""Compare the IPC lesson with real local pipes, shared memory and process startup."""

import errno
import multiprocessing
import os
import signal
import subprocess
import sys
from multiprocessing.shared_memory import SharedMemory


def check_pipe():
    reader, writer = os.pipe()
    other_writer = os.dup(writer)
    try:
        os.write(writer, b"AB")
        os.close(writer)
        writer = None
        assert os.read(reader, 2) == b"AB"
        os.set_blocking(reader, False)
        try:
            os.read(reader, 1)
        except BlockingIOError as error:
            assert error.errno in (errno.EAGAIN, errno.EWOULDBLOCK)
        else:
            raise AssertionError("a write end is still open")
        os.write(other_writer, b"CD")
        os.close(other_writer)
        other_writer = None
        assert os.read(reader, 2) == b"CD"
        assert os.read(reader, 1) == b""
    finally:
        for descriptor in (reader, writer, other_writer):
            if descriptor is not None:
                os.close(descriptor)


def write_shared(name, halfway, continue_write, ready):
    shared = SharedMemory(name)
    try:
        shared.buf[0] = 7
        halfway.set()
        assert continue_write.wait(10)
        shared.buf[1] = 9
        ready.set()
    finally:
        shared.close()


def check_shared_memory():
    spawn = multiprocessing.get_context("spawn")
    halfway, continue_write, ready = spawn.Event(), spawn.Event(), spawn.Event()
    shared = SharedMemory(create=True, size=2)
    shared.buf[:2] = b"\x00\x00"
    writer = spawn.Process(target=write_shared, args=(shared.name, halfway, continue_write, ready))
    try:
        writer.start()
        assert halfway.wait(10)
        assert list(shared.buf[:2]) == [7, 0]
        continue_write.set()
        assert ready.wait(10)
        assert list(shared.buf[:2]) == [7, 9]
        writer.join(10)
        assert writer.exitcode == 0
    finally:
        if writer.is_alive():
            writer.terminate()
            writer.join(10)
        shared.close()
        shared.unlink()


def check_spawn():
    variable_name = "CSQUEST_IPC_DEMO_COLOR"
    child_script = (
        "import os,sys; sys.stdin.readline(); "
        f"color=os.environ[{variable_name!r}]; "
        "print(color, 7 if color=='blue' else 4)"
    )
    first_environment = {**os.environ, variable_name: "blue"}
    launch = [sys.executable, "-c", child_script]
    with subprocess.Popen(
        launch, env=first_environment, text=True, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
    ) as child:
        second_environment = {**first_environment, variable_name: "red"}
        second = subprocess.run(
            launch, env=second_environment, input="run\n", capture_output=True, text=True,
            check=True, timeout=10,
        )
        assert second.stdout.strip() == "red 4"
        output, _ = child.communicate("run\n", timeout=10)
        assert child.returncode == 0
        assert output.strip() == "blue 7"


def check_signal_if_supported():
    if not hasattr(signal, "pthread_sigmask") or not hasattr(signal, "SIGUSR1"):
        return False
    received = []
    notice = signal.SIGUSR1
    previous_handler = signal.signal(notice, lambda signum, frame: received.append(signum))
    previous_mask = signal.pthread_sigmask(signal.SIG_BLOCK, {notice})
    try:
        signal.raise_signal(notice)
        signal.raise_signal(notice)
        assert notice in signal.sigpending()
        signal.pthread_sigmask(signal.SIG_UNBLOCK, {notice})
        assert received == [notice]
    finally:
        signal.pthread_sigmask(signal.SIG_SETMASK, previous_mask)
        signal.signal(notice, previous_handler)
    return True


if __name__ == "__main__":
    check_pipe()
    check_shared_memory()
    check_spawn()
    print({"pipe": True, "shared_memory": True, "environment": True,
           "posix_standard_signal": check_signal_if_supported()})
