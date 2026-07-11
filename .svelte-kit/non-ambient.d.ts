
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	type MatcherParam<M> = M extends (param : string) => param is (infer U extends string) ? U : string;

	export interface AppTypes {
		RouteId(): "/" | "/players" | "/players/[id]" | "/players/[id]/edit" | "/tournaments" | "/tournaments/[id]" | "/tournaments/[id]/match" | "/tournaments/[id]/match/[matchId]";
		RouteParams(): {
			"/players/[id]": { id: string };
			"/players/[id]/edit": { id: string };
			"/tournaments/[id]": { id: string };
			"/tournaments/[id]/match": { id: string };
			"/tournaments/[id]/match/[matchId]": { id: string; matchId: string }
		};
		LayoutParams(): {
			"/": { id?: string | undefined; matchId?: string | undefined };
			"/players": { id?: string | undefined };
			"/players/[id]": { id: string };
			"/players/[id]/edit": { id: string };
			"/tournaments": { id?: string | undefined; matchId?: string | undefined };
			"/tournaments/[id]": { id: string; matchId?: string | undefined };
			"/tournaments/[id]/match": { id: string; matchId?: string | undefined };
			"/tournaments/[id]/match/[matchId]": { id: string; matchId: string }
		};
		Pathname(): "/" | "/players" | `/players/${string}/edit` & {} | "/tournaments" | `/tournaments/${string}` & {} | `/tournaments/${string}/match/${string}` & {};
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): string & {};
	}
}