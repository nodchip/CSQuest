import multiprocessing
import os
import threading


def update_record(record, observed):
    record["value"] = 1
    observed.append((os.getpid(), threading.get_ident()))


def report_from_process(record, sender):
    record["value"] = 1
    with sender:
        sender.send((os.getpid(), record["value"]))


def main():
    record = {"value": 0}
    observed = []
    worker_thread = threading.Thread(target=update_record, args=(record, observed))
    worker_thread.start()
    worker_thread.join(timeout=10)
    assert not worker_thread.is_alive()
    assert observed == [(os.getpid(), worker_thread.ident)]
    assert worker_thread.ident != threading.get_ident()
    assert record["value"] == 1

    record["value"] = 0
    spawn = multiprocessing.get_context("spawn")
    receiver, sender = spawn.Pipe(duplex=False)
    worker_process = spawn.Process(target=report_from_process, args=(record, sender))
    with receiver, sender:
        worker_process.start()
        sender.close()
        try:
            assert receiver.poll(10), "the child did not send a value"
            source_pid, message = receiver.recv()
            worker_process.join(timeout=10)
            assert worker_process.exitcode == 0
        finally:
            if worker_process.is_alive():
                worker_process.terminate()
                worker_process.join(timeout=10)
    assert source_pid != os.getpid()
    assert record["value"] == 0
    assert message == 1
    print({"shared_thread_record": 1, "private_process_record": 0, "retained_message": message})


if __name__ == "__main__":
    main()
