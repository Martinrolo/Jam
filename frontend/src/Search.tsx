import React, { useEffect, useState } from "react";
import { Container, Form } from "react-bootstrap";
const API = '/api';

interface SearchProps {
    accessToken: string
}

export default function Search({ accessToken }: SearchProps)
{
    const [searchText, setSearchText] = useState("");
    const [searchResults, setSearchResults] = useState([]);

    //Get tracks when typing search text
    useEffect(() => {
        if(!searchText) return setSearchResults([]);

        async function searchTracks(searchText: string)
        {
            try {
                const res = await fetch(`${API}/search`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ accessToken, searchText }),
                });

                if (!res.ok) console.log("Error");

                const data = await res.json();
                console.log(data)

                setSearchResults(data);

                //TODO: Set songs in container
                //TODO: Create interface for search results data
                
                // setSongs(await res.json());
                // setLoading(false);
            } catch (err) {
                console.log("Error")
            }
        }

        searchTracks(searchText);
    }, [searchText]);

    return (
        <>
            <Container>
                <Form.Control 
                    type="search"
                    placeholder="Search song..."
                    value={searchText}
                    onChange={e => setSearchText(e.target.value)}
                />
            </Container>
            <div className="search-results">
                {searchResults.map((track) => (
                    track
                ))}
            </div>
        </>
    )
}