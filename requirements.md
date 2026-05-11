

This needs to be online tool to create "Lifeline chart".
The idea is to collect date of the event, events description, feelings and score.
The score should be between -10 and +10.

The lifeline chart is a graph of the human life. The first entry will be born of the person, then maybe first day at school etc, together with the feelings
related to the event.

The tricky part is that I want this to be hosted on a plain server: without access to any servlets, databases, cgi etc; for example: cloudflare pages or github pages.
Additionally I would like to have option to close the computer on one day and continue my work on another day, so there needs to be browser storage in use.
And I would like this not to be deleted by accident or browser update (I don't know if that's possible!).

The graph should be colored: the higher the positive value the greener the line is, the lower the value: more reddish the line is. Or the content between the timeline
and the graph.

So a kind of sinusoide will be created.

Additionally: create Dockerfile, so I can build and test it locally.
